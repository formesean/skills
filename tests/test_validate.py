import json
from pathlib import Path
import tempfile
import unittest

from harness.validate import validate_claude_marketplace


class ClaudeMarketplaceTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.catalog = self.root / '.claude-plugin/marketplace.json'
        self.catalog.parent.mkdir()
        self.entry = {'name': 'rugby', 'source': './plugins/claude-code/rugby'}
        self.manifest = self.root / self.entry['source'] / '.claude-plugin/plugin.json'
        self.manifest.parent.mkdir(parents=True)
        self.manifest.write_text('{"name": "rugby"}')

    def check_entries(self, entries):
        self.catalog.write_text(json.dumps({'plugins': entries}))
        validate_claude_marketplace(self.root)

    def test_nested_manifest_without_root_plugin(self):
        self.check_entries([self.entry])

    def test_empty_catalog(self):
        with self.assertRaisesRegex(ValueError, 'missing Rugby plugin'):
            self.check_entries([])

    def test_old_root_source(self):
        self.entry['source'] = './'
        with self.assertRaisesRegex(ValueError, 'expected source .*plugins/claude-code/rugby'):
            self.check_entries([self.entry])

    def test_wrong_catalog_name(self):
        self.entry['name'] = 'skills'
        with self.assertRaisesRegex(ValueError, "expected plugin name 'rugby', got 'skills'"):
            self.check_entries([self.entry])

    def test_wrong_manifest_name(self):
        self.manifest.write_text('{"name": "skills"}')
        with self.assertRaisesRegex(ValueError, "expected marketplace name 'rugby', got 'skills'"):
            self.check_entries([self.entry])
