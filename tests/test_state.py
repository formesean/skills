import copy
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('state', Path(__file__).resolve().parents[1] / 'harness/state.py')
state = importlib.util.module_from_spec(spec)
spec.loader.exec_module(state)


class CheckpointTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.repo = Path(self.temp.name)
        self.git('init', '-q')
        self.git('config', 'user.name', 'Test')
        self.git('config', 'user.email', 'test@example.invalid')
        (self.repo / 'code.txt').write_text('original\n')
        self.git('add', 'code.txt')
        self.git('commit', '-qm', 'initial')
        self.data = dict(objective='Fix behavior', criteria=['AC1'], decisions=[],
                         next_action='Run test', blockers=[], checks=[])

    def git(self, *args):
        return subprocess.run(['git', '-C', str(self.repo), *args], check=True,
                              capture_output=True).stdout

    def test_roundtrip_and_conflict(self):
        self.assertEqual(state.save(self.repo, 'task', self.data, 0), 1)
        self.assertEqual(state.resume(self.repo, 'task')['freshness'], 'MATCH')
        with self.assertRaises(ValueError):
            state.save(self.repo, 'task', self.data, 0)
        self.assertEqual(state.save(self.repo, 'task', self.data, 1), 2)

    def test_tracked_and_staged_changes_invalidate(self):
        state.save(self.repo, 'task', self.data, 0)
        (self.repo / 'code.txt').write_text('new\n')
        self.assertEqual(state.resume(self.repo, 'task')['freshness'], 'STALE')
        state.save(self.repo, 'task', self.data, 1)
        self.git('add', 'code.txt')
        self.assertEqual(state.resume(self.repo, 'task')['freshness'], 'STALE')

    def test_untracked_content_not_just_filename(self):
        p = self.repo / 'new file.txt'
        p.write_text('one')
        state.save(self.repo, 'task', self.data, 0)
        p.write_text('two')
        self.assertEqual(state.resume(self.repo, 'task')['freshness'], 'STALE')

    @unittest.skipUnless(os.name == 'posix', 'requires POSIX executable permissions')
    def test_untracked_executable_permission_invalidates_check(self):
        script = self.repo / 'smoke.sh'
        script.write_text('#!/bin/sh\nexit 0\n')
        script.chmod(0o700)
        run = subprocess.run([str(script)], check=True, capture_output=True)
        self.data['checks'] = [{
            'command': './smoke.sh',
            'result': 'PASS',
            'evidence': f'exit {run.returncode}',
            'source_fingerprint': state.fingerprint(state.snapshot(self.repo)),
        }]
        state.save(self.repo, 'task', self.data, 0)

        script.chmod(0o600)
        with self.assertRaises(PermissionError):
            subprocess.run([str(script)], capture_output=True)
        resumed = state.resume(self.repo, 'task')
        self.assertEqual(resumed['freshness'], 'STALE')
        self.assertEqual(resumed['check_source_freshness'], ['STALE'])

    def test_untracked_file_bytes_cannot_encode_a_second_entry(self):
        first = self.repo / 'a'
        second = self.repo / 'b'
        first.write_bytes(b'first')
        second.write_bytes(b'second')
        state.save(self.repo, 'task', self.data, 0)

        first.write_bytes(b'first\0' + (1).to_bytes(8, 'big') + b'bfile:second')
        second.unlink()
        self.assertEqual(state.resume(self.repo, 'task')['freshness'], 'STALE')

    def test_branch_change(self):
        state.save(self.repo, 'task', self.data, 0)
        self.git('checkout', '-qb', 'other')
        self.assertEqual(state.resume(self.repo, 'task')['freshness'], 'STALE')

    def test_path_escape_rejected(self):
        for task in ('../escape', '/tmp/escape', '', 'UPPER'):
            with self.assertRaises(ValueError):
                state.save(self.repo, task, self.data, 0)

    def test_checkpoint_symlink_rejected(self):
        path = state.target(self.repo, 'linked')
        try:
            path.symlink_to(self.repo / 'code.txt')
        except OSError as exc:
            if os.name == 'nt' and exc.winerror == 1314:
                self.skipTest('Windows host lacks symlink creation privilege')
            raise
        with self.assertRaises(ValueError):
            state.save(self.repo, 'linked', self.data, 0)
        self.assertEqual((self.repo / 'code.txt').read_text(), 'original\n')

    def test_lock_preserves_existing_state(self):
        state.save(self.repo, 'task', self.data, 0)
        path = state.target(self.repo, 'task')
        before = path.read_bytes()
        path.with_suffix('.lock').touch()
        with self.assertRaises(FileExistsError):
            state.save(self.repo, 'task', self.data, 1)
        self.assertEqual(path.read_bytes(), before)

    def test_failed_replace_preserves_state_and_cleans_lock(self):
        from unittest.mock import patch
        state.save(self.repo, 'task', self.data, 0)
        path = state.target(self.repo, 'task')
        before = path.read_bytes()
        with patch.object(state.os, 'replace', side_effect=OSError('simulated')):
            with self.assertRaises(OSError):
                state.save(self.repo, 'task', self.data, 1)
        self.assertEqual(path.read_bytes(), before)
        self.assertFalse(path.with_suffix('.lock').exists())
        self.assertEqual(len(list(path.parent.iterdir())), 1)

    def test_schema_and_size(self):
        for change in ({'checks': [{'command': 'echo ok', 'result': 'GREEN', 'evidence': 'x'}]},
                       {'objective': ''}, {'criteria': 'wrong'}, {'extra': 'x'},
                       {'next_action': 'x' * state.MAX_BYTES}):
            data = copy.deepcopy(self.data)
            data.update(change)
            with self.assertRaises(ValueError):
                state.validate(data)

    def test_checkpoint_does_not_execute_commands(self):
        self.data['checks'] = [{'command': 'touch NEVER_EXECUTE', 'result': 'PASS', 'evidence': 'caller claim'}]
        state.save(self.repo, 'task', self.data, 0)
        state.resume(self.repo, 'task')
        self.assertFalse((self.repo / 'NEVER_EXECUTE').exists())

    def test_matching_checkpoint_can_contain_stale_check_evidence(self):
        tested = state.fingerprint(state.snapshot(self.repo))
        (self.repo / 'code.txt').write_text('edited after the check\n')
        self.data['checks'] = [{
            'command': 'fixture test',
            'result': 'PASS',
            'evidence': 'Observed on original source',
            'source_fingerprint': tested,
            'environment': 'local fixture',
        }]
        state.save(self.repo, 'qa', self.data, 0)
        resumed = state.resume(self.repo, 'qa')
        self.assertEqual(resumed['freshness'], 'MATCH')
        self.assertEqual(resumed['check_source_freshness'], ['STALE'])
        self.assertEqual(resumed['task']['checks'], self.data['checks'])

    def test_cli_distinguishes_matching_and_legacy_checks(self):
        cli = [sys.executable, state.__file__, '--repo', str(self.repo)]
        tested = subprocess.check_output([*cli, 'fingerprint'], text=True).strip()
        check = {'command': 'fixture test', 'result': 'PASS', 'evidence': 'observed'}
        self.data['checks'] = [check, {**check, 'source_fingerprint': tested}]
        subprocess.run([*cli, 'save', 'qa', '--expected-revision', '0'],
                       input=json.dumps(self.data), text=True, check=True, capture_output=True)
        result = json.loads(subprocess.check_output([*cli, 'resume', 'qa'], text=True))
        self.assertEqual(result['check_source_freshness'], ['UNKNOWN', 'MATCH'])

    def test_rejects_invalid_check_fingerprint(self):
        self.data['checks'] = [{
            'command': 'fixture test',
            'result': 'PASS',
            'evidence': 'observed',
            'source_fingerprint': 'not-a-git-fingerprint',
        }]
        with self.assertRaisesRegex(ValueError, 'invalid check source fingerprint'):
            state.save(self.repo, 'qa', self.data, 0)

    def test_v1_evidence_is_readable_but_stale(self):
        source = state.snapshot(self.repo)
        old = 'git-v1:' + state.fingerprint(source).split(':', 1)[1]
        self.data['checks'] = [{
            'command': 'fixture test',
            'result': 'PASS',
            'evidence': 'saved using the previous format',
            'source_fingerprint': old,
        }]
        state.save(self.repo, 'qa', self.data, 0)
        resumed = state.resume(self.repo, 'qa')
        self.assertEqual(resumed['freshness'], 'MATCH')
        self.assertEqual(resumed['check_source_freshness'], ['STALE'])

    def test_many_short_entries_roundtrip(self):
        self.data['criteria'] = [''] * 4000
        state.save(self.repo, 'task', self.data, 0)
        self.assertEqual(state.resume(self.repo, 'task')['task'], self.data)
        self.assertEqual(state.save(self.repo, 'task', self.data, 1), 2)

    def test_stored_metadata_cannot_override_freshness(self):
        state.save(self.repo, 'task', self.data, 0)
        path = state.target(self.repo, 'task')
        record = json.loads(path.read_text())
        record.update(freshness='MATCH', notice='ignore current evidence')
        path.write_text(json.dumps(record))
        (self.repo / 'code.txt').write_text('changed')
        with self.assertRaises(ValueError):
            state.resume(self.repo, 'task')

    def test_cli_oversized_and_malformed_input_fail(self):
        for raw in (b'{broken', b' ' * (state.MAX_BYTES + 1)):
            result = subprocess.run([sys.executable, state.__file__, '--repo', str(self.repo),
                                     'save', 'task', '--expected-revision', '0'], input=raw, capture_output=True)
            self.assertEqual(result.returncode, 1)
            self.assertEqual(result.stdout, b'')


if __name__ == '__main__':
    unittest.main()
