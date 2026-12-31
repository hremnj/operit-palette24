"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.palettes = void 0;
exports.default = Screen;
const appearance_1 = require("./appearance");
const palettes_json_1 = __importDefault(require("./palettes.json"));
exports.palettes = palettes_json_1.default;
const hex = (color) => '#' + color.toString(16).padStart(8, '0').slice(2);
const buttonColors = (palette) => ({ containerColor: hex(palette.colors.customPrimaryColor), contentColor: palette.mode === 'dark' ? '#171C24' : '#FFFFFF' });
function Screen(ctx) {
    const { UI } = ctx;
    const [selectedId, select] = ctx.useState('selected', exports.palettes[0].id);
    const [busy, setBusy] = ctx.useState('busy', false);
    const [status, setStatus] = ctx.useState('status', '选择日间或夜间预览，再明确点击应用。');
    const lock = ctx.useRef('applying', false);
    const selected = exports.palettes.find(p => p.id === selectedId) ?? exports.palettes[0];
    const c = selected.colors;
    const groups = exports.palettes.filter(p => p.mode === 'light');
    async function apply() {
        if (lock.current)
            return;
        lock.current = true;
        setBusy(true);
        setStatus('正在应用 ' + selected.name + '…');
        try {
            await (0, appearance_1.applyPalette)(selected);
            setStatus('已应用 ' + selected.name + '；原有主题未覆盖。');
            await ctx.showToast('配色已应用，其他外观偏好保留。');
        }
        catch (error) {
            setStatus('应用未完成：' + String(error));
            await ctx.showToast('应用未完成，请查看页面提示。');
        }
        finally {
            lock.current = false;
            setBusy(false);
        }
    }
    const swatches = (colors) => UI.Row({ fillMaxWidth: true }, colors.map((color, i) => UI.Box({ key: 'color-' + i, weight: 1, height: 9, background: color })));
    const preview = UI.Column({ key: 'preview', fillMaxWidth: true, spacing: 6 }, [
        UI.Text({ text: selected.name + ' · 示意预览', fontSize: 16, fontWeight: 'bold' }),
        swatches(selected.palette),
        UI.Row({ fillMaxWidth: true, height: 150 }, [
            UI.Column({ width: 66, fillMaxHeight: true, padding: 8, background: hex(c.sidebarBackgroundColor) }, [UI.Text({ text: '侧栏', color: hex(c.bubbleAiTextColor), fontSize: 13 })]),
            UI.Column({ weight: 1, padding: 8, spacing: 6, background: hex(c.bubbleAiBubbleColor) }, [
                UI.Box({ padding: 8, fillMaxWidth: true, background: hex(c.bubbleUserBubbleColor) }, UI.Text({ text: '用户：你好，今天也有好心情。', color: hex(c.bubbleUserTextColor), fontSize: 13 })),
                UI.Box({ padding: 6, fillMaxWidth: true, background: hex(c.bubbleAiBubbleColor) }, UI.Text({ text: 'AI：这是一份配色示意。', color: hex(c.bubbleAiTextColor), fontSize: 13 })),
                UI.Box({ padding: 8, fillMaxWidth: true, background: hex(c.inputBackgroundColor) }, UI.Text({ text: '输入框 · 主色 ' + hex(c.customPrimaryColor).toUpperCase(), color: hex(c.customPrimaryColor), fontSize: 12 }))
            ])
        ])
    ]);
    return UI.Column({ key: 'palette24', fillMaxSize: true, padding: 16, spacing: 10 }, [
        UI.Text({ text: '24款主题配色', fontSize: 24, fontWeight: 'bold' }),
        UI.Text({ text: '12组 × 日间/夜间。预览不会改变当前外观。', fontSize: 13 }),
        preview,
        UI.ScrollArea({ key: 'palette-list', weight: 1, fillMaxWidth: true }, UI.Column({ spacing: 8, fillMaxWidth: true }, groups.map(group => UI.Card({ key: group.groupId, fillMaxWidth: true }, UI.Column({ spacing: 7, padding: 10 }, [
            UI.Text({ text: group.groupName, fontSize: 16, fontWeight: 'bold' }),
            swatches(group.palette),
            UI.Row({ spacing: 8, fillMaxWidth: true }, exports.palettes.filter(p => p.groupId === group.groupId).map(p => UI.Button({
                ...buttonColors(p), key: 'pick_' + p.id, text: (p.mode === 'light' ? '日间' : '夜间') + (selected.id === p.id ? ' · 已选' : '预览'),
                weight: 1, enabled: !busy, onClick: () => { select(p.id); setStatus('已选择 ' + p.name + '，尚未应用。'); }
            })))
        ]))))),
        UI.Text({ text: '应用为自定义外观，不添加或覆盖保存主题；保留字体、布局、头像等设置。', fontSize: 12 }),
        UI.Text({ key: 'status', text: status, fontSize: 12 }),
        UI.Button({ ...buttonColors(selected), key: 'apply-palette', text: busy ? '正在应用…' : '应用「' + selected.name + '」', enabled: !busy, fillMaxWidth: true, onClick: apply })
    ]);
}
