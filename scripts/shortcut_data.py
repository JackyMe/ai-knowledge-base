"""Shared, ordered data for the coding assistant desk and the site search."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'content' / 'shortcuts'
LANGS = ('zh', 'en', 'ja', 'ko')
TOOLS = {'codex': 'Codex', 'claude-code': 'Claude Code', 'antigravity': 'Antigravity',
         'copilot': 'GitHub Copilot', 'grok-build': 'Grok Build', 'opencode': 'OpenCode',
         'kimi': 'Kimi Code', 'trae': 'TRAE'}
LAUNCH = {
    'codex': ('codex', '?', 'shortcuts', 'cli'),
    'claude-code': ('claude', '/help', 'help', 'cli-reference'),
    'antigravity': ('agy', '/help', 'help', 'cli'),
    'copilot': ('copilot', '/help', 'session-help', 'overview'),
    'grok-build': ('grok', '/help', 'shortcuts', 'cli'),
    'opencode': ('opencode', 'Ctrl + P', 'palette', 'tui'),
    'kimi': ('kimi', '/help', 'help', 'start'),
    'trae': ('traecli', '/help', 'help', 'basics'),
}
# Detailed chapters that are related to a specific operation. Every target exists in all locales.
FURTHER = {
    'codex': {'dots':'dot-handoff','skydive':'skydive voice desktop-voice',
              'config-reference':'debug-config strict config','account-switch':'login login-status',
              'profiles':'profile','third-party-models':'model','automation':'persistent goal',
              'permissions':'permissions read-only','remote-work':'phone phone-review'},
    'claude-code': {'account-switch':'switch-account two-accounts auth-status','config-auth':'config',
                    'claude-recovery':'rewind','model-cost':'model effort effort-keys ultrathink',
                    'automation':'loop goal print-json','claude-memory':'memory',
                    'voice-dictation':'voice voice-tap','extensions':'mcp connector-files',
                    'skill-engineering':'skills reload-skills skill-doctor'},
    'antigravity': {'sec2':'login-status switch-account','sec9':'lab','sec4':'migrate workflows',
                    'sec7':'inspect-approval quick-approve','sec3':'agent-view rewind transcript'},
    'grok-build': {'ch3-1':'version checkpoint rewind resume-codex resume-claude'},
}
SURFACES = ('cli', 'desktop', 'ide', 'web', 'mobile', 'all')
KINDS = ('terminal', 'slash', 'key', 'path', 'prompt')
GOALS = ('start', 'input', 'steer', 'resume', 'context', 'verify', 'create', 'automate')
GUIDES = {'codex': ('codex-guide', 'commands'), 'claude-code': ('claude-code-guide', 'commands'),
          'antigravity': ('antigravity-usage', 'sec3'), 'grok-build': ('grok-ecosystem-guide', 'ch3-1')}
PLAY = ('codex-pet', 'codex-desktop-pet', 'claude-code-buddy', 'claude-code-radio',
        'claude-code-powerup', 'claude-code-stickers', 'claude-code-emoji',
        'antigravity-theme', 'antigravity-cli-theme', 'copilot-rubber-duck', 'opencode-intro')
# Select actual records rather than maintaining a second copy of the instructions.
# A blank means we don't have a directly comparable action for this tool.
COMPARE = {
    'undo': ['rewind', 'rewind', 'transcript rewind', 'undo', 'rewind checkpoint', 'undo', 'undo', 'undo'],
    'resume': ['resume', 'resume', 'resume', 'resume', 'resume', 'resume', 'resume', 'resume'],
    'queue': ['queue', 'queue', 'queue', 'queue', 'queue', 'queue', 'queue', 'queue'],
    'side': ['side', 'btw', 'btw', '', 'btw', 'btw', 'btw', 'btw side'],
    'plan': ['plan', 'plan', 'plan', 'plan', 'plan', 'agents', 'plan', 'plan'],
    'model': ['model desktop-models', 'model desktop-model', 'model desktop-model', 'model', 'model', 'model', 'model', 'model'],
    'compact': ['compact', 'compact', 'compact', 'compact', 'compact', 'compact', 'compact', 'compact'],
    'fork': ['fork worktree', 'branch worktree', 'fork worktree', 'fork worktree', 'fork', '', 'fork', 'worktree'],
    'voice': ['voice desktop-voice skydive', 'voice desktop-call', 'dictate voice desktop-voice', 'voice', 'desktop-voice', '', '', ''],
    'check': ['diff review', 'diff review', 'diff diff-comment', 'diff review', 'checkpoint', 'diff-mark', '', 'diff review'],
    'interrupt': ['interrupt','interrupt','interrupt','stop','interrupt','interrupt','interrupt','interrupt'],
    'newline': ['newline'] * 8,
    'ctrlo': ['last-reply','transcript desktop-detail','details','timeline','allow-toggle','recent','output','transcript'],
    'ctrlk': ['cut-line','cut-end','quick-approve find-chat','','desktop-panel','cut-end','','cut-end'],
    'ctrlr': ['history','history','artifact','history','recent','','','history'],
    'ctrls': ['','stash','','stash','stash','','steer',''],
    'usage': ['usage','usage','usage','usage','usage','','usage','status'],
}
TASKS = {
    'undo': ['talk', 'choose', 'talk both', 'choose', 'talk files', 'both', 'talk', 'both'],
    'ctrlo': ['','','','','warn','','',''],
    'ctrlk': ['cut','cut','warn search','','','cut','','cut']
}
LAB = {'codex': ('plan','side','diff'), 'claude-code': ('plan','btw','diff'),
       'antigravity': ('plan','btw','diff')}


def suffix(lang):
    return '' if lang == 'zh' else '.' + lang


def read(name):
    return json.loads((DATA / (name + '.json')).read_text(encoding='utf-8'))


def localized(value, lang):
    return value[lang] if isinstance(value, dict) else value


def records():
    for tool in TOOLS:
        data = read(tool)
        assert data['tool'] == tool
        yield data


def permalink(tool, item):
    return tool + '-' + item['id']


def index_records(lang):
    """Compact entries for the lazy homepage index. No HTML, examples or repeated URLs."""
    ui = read('ui/' + lang)
    for data in records():
        tool = data['tool']
        entries = []
        for item in data['items']:
            name = permalink(tool, item)
            action = localized(item['action'], lang)
            title, how, _ = item[lang]
            flags = ('s' if item['level'] == 'start' else '') + ('g' if item['gem'] else '') + ('p' if name in PLAY else '')
            entries.append([name, action, title, how, item['tags'], item['kind'], item['surface'], flags, item.get('win','')])
        yield {'id': tool, 'label': TOOLS[tool], 'text': ui['about'][tool], 'actions': entries}
