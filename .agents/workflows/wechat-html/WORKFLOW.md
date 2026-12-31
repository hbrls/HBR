---
name: wechat-html
description: 把问答或报告整理成可在微信内置浏览器中直接打开的单文件 HTML。根据内容决定页数，左右横滑、整屏吸附、底部指示，无脚本、无外链。
metadata:
  version: 0.0.2
---

# wechat-html · 微信横滑卡片

> updated_by: Codex - GPT-6
> updated_at: 2026-12-31 14:21:24

## 发布边界（必须）

本工作流只处理**页面级单文件裸 HTML 直接发送到微信聊天窗口并打开**的场景。产物不会经过公众号图文编辑器、公众号文章编辑器、复制粘贴清洗流程或其他 HTML 外层包装；排查问题时不得引入这些发布链路的假设。

这不是公众号文章排版工作流，也不适用于把 HTML 片段粘贴到公众号后台的场景。所有尺寸、视口、滚动和吸附行为，均以这份独立 HTML 在微信内置浏览器中的页面上下文为准。

## 内容与页数

**按内容决定页数，不设四屏上限。** [四屏示例](assets/example.html) 只演示一种问答组织方式。先读完整输入，再确定实际屏数 N，每屏一个重点，不跨屏断句。

- **问答**先核实所需事实，在对话中精简作答，卡片与回答保持一致。结论、展开、依据、延伸可按需要合并或拆分。事实未确证时说明验证方法。
- **报告**先读取全文，包括折叠内容、榜单和附录。按原顺序每章一屏，保留主旨、依据、重要分歧及出处。准确区分原文、转述、猜测与已核实的事实。引文核对原话和归属。
- **首尾**按阅读需要安排。标题、统计、时间范围可合成封面，章节多时可加一屏静态目录。榜单、结语或来源有独立价值时再单列。目录和页码以最终屏序为准，不添加空白页或重复的封底。
- **取舍**在对话中交代页数和分配。原文过长时精炼每章，说明节选范围。必要时另附全文，避免压缩字号、裁切正文或在卡面内加滚动区。

## 输入与产出

- **输入**：问题、报告链接、文本或文件。
- **产出**：一个页面级 HTML 单文件，落盘到系统临时目录：

```bash
mkdir -p "${TMPDIR:-/tmp}/wechat-html"
```

产物路径：`${TMPDIR:-/tmp}/wechat-html/<uuid>.html`。`TMPDIR` 在 macOS 上由系统提供，未设置时回退到 `/tmp`。

**`<uuid>` 由 Agent 自己生成，不调用任何命令或脚本**（不用 `uuidgen`、不用 `python3`、不用 `$RANDOM`）：

- 形式：小写 UUID v4，`8-4-4-4-12` 共 32 位十六进制，第 13 位固定为 `4`，第 17 位取 `8`/`9`/`a`/`b`，例如 `f47ac10b-58cc-4372-a567-0e02b2c3d479`。
- 每次产出都**重新生成一个**：不复用上一个、不与本次会话中任何已用过的相同、不使用本文档里的示例值。
- 文件名就是 `<uuid>.html`，不加前缀、时间戳或序号。
- 注意这只是**避免重名**的标识，不是密码学随机数，不得用于任何安全用途。

## 使用流程

**必须由 Agent 直接仿照 [template.html](assets/template.html) 编写完整 HTML。** 禁止编写或调用脚本、模板引擎等工具生成、拼接或批量替换 HTML，也不准备 JSON 等中间数据文件。检查命令只读成品。

1. 读原文、核对信息、确定屏数和顺序，在对话中作答或说明编排。
2. 通读模板，沿用文档头、内嵌样式、滑轨和首帧初始化方式。在上述临时目录中新建 HTML 文件，保留仓库中的模板与示例原样。
3. 直接写入短标题和各屏 HTML。模板用四屏演示，按实际需要增减完整的 `section.screen`，逐屏写好 `.content` 内的正文、署名与出处。将原文中的 HTML 特殊字符转义。
4. 按最终顺序逐屏填写 `aria-label`、页码和 `.dots`，核对目录。只有一屏时去掉翻页提示。
5. 按下文清单检查成品，报告屏数、文件路径和检查结果。

## 生成规则

### 必备约束（MUST）

| 项 | 要求 |
| --- | --- |
| 文件形态 | 页面级单文件：完整 `<!DOCTYPE html>`，自带 `<style>` |
| 文件名 | `${TMPDIR:-/tmp}/wechat-html/<uuid>.html`，`<uuid>` 由 **Agent 自己生成**的一次性小写 UUID v4；不得复用、不得用命令或脚本生成、不得加前缀或后缀 |
| 外链 | **零外链**。禁止 `<link>`、`@import`、`<script src>`，禁止把出处写成可点 `href`（点它会发起网络请求）；出处用纯文本 |
| 脚本 | **零 JS**。不写 `<script>`，不写 `on*=` 事件属性 |
| 视口 | `viewport` 必须含 `maximum-scale=1.0` 与 `user-scalable=no` 以禁缩放，并带 `viewport-fit=cover` |
| 滑轨 | `<body>` 下只有一个 `.deck`，其内部按内容顺序生成 N 个 `section.screen`，N 为正整数 |
| 吸附方向 | **左右横滑**：每个 `.screen` 上 `scroll-snap-align: start` + `scroll-snap-stop: always`；`.deck` 首帧先为 `scroll-snap-type: none`，由 CSS 在 **T+500ms** 切换为 `x mandatory`。最终三者缺一即不算整屏吸附 |
| 滚动态 | `html`、`body` 与 `.deck` 阻止纵向滚动；`.screen` 保持可见溢出，避免微信 WebView 将百分比高度链裁成空白；页面不设置任何纵向滚动容器 |
| 版心 | `.content` 固定 **360 × 680**：`width: 360px` + `height: 680px`；不得改成可伸缩高度或增加纵向滚动兜底 |
| 纵向排布 | 卡面**顶部对齐 + 原有上边距**：`.content` 保持普通文档流，使用 `margin: 20px auto 0`；禁止改成 `margin: auto` 或 flex 居中，也不得增加底部外部 padding |
| 指示点 | 每屏一份 `.dots`，仅当前屏的圆点带 `.on`。长报告使用下文的紧凑或局部指示方式 |
| 指示点定位 | `.dots` 必须放在 `.content` **内部**、以卡面为定位基准（`position: absolute` + `bottom`），即**相对卡面底边**，不是相对屏幕底边 |
| 占位符 | 残留任何 `{...}` 占位符即视为未完成 |

### 多屏与整屏吸附（本版核心）

**为什么是 CSS scroll-snap**：零 JS 即可实现左右横滑和整屏吸附。首帧延迟开启是为规避已在微信实机观察到的初始化随机偏移：所有屏必须从首帧起完整存在且保持 `flex: 0 0 100%` / `width: 100%`，滑轨先暂不吸附，500ms 后再开启吸附。

**结构**（每屏三层 + 指示点）：

```html
<body>                                        <!-- 页面自身不滚动 -->
  <div class="deck">                          <!-- 首帧 none，T+500ms 后 x mandatory -->
    <section class="screen">                  <!-- flex: 0 0 100%，各占满一屏宽 -->
      <div class="content">                   <!-- 卡面固定 360 × 680，顶部对齐 + 水平居中 -->
          …正文…
          <div class="dots">                  <!-- 以卡面为基准，挂在卡面底边内侧 -->
            <span class="dot on"></span><span class="dot"></span><span class="dot"></span><span class="dot"></span>
          </div>
      </div>
    </section>
    …共 N 个 .screen，图中圆点以四屏为例
  </div>
</body>
```

整屏吸附三要素（T+500ms 后生效）：

1. 滚动容器声明吸附类型 —— `.deck { scroll-snap-type: x mandatory; }`（`x` 即左右方向）
2. 每个吸附点声明对齐位置 —— `.screen { scroll-snap-align: start; }`
3. 每个吸附点声明吸附停靠 —— `.screen { scroll-snap-stop: always; }`，让一次滑动只翻一屏，不会甩过中间屏

`scroll-snap-stop: always` 在较老的 WebView 上可能被忽略，表现退化为「一次滑动可能连翻两屏」，内容仍完整可读，可接受。

**首帧初始化顺序（必须保留）**：

1. 全部 N 个 `.screen` 从首帧起渲染。此前实机观察中，延迟扩展后续屏仍出现随机跳屏。初始化动画不得改变屏宽、高度、flex、display 或滚动总宽度；每屏布局必须稳定。
2. `.deck` 首帧同时声明 `scroll-snap-type: none` 与 `-webkit-scroll-snap-type: none`，使初始阶段暂不参与 snap 选点。
3. `.deck` 用 `animation: enable-snap-later 500ms step-end both` 在 T+500ms 的结束点切换到 `x mandatory`（含带前缀声明）。关键帧 `from` 为 `none`、`to` 为 `x mandatory`；`both` 保持初始值和结束后的吸附状态。不得叠加额外 delay：原验证页的 `100ms` 动画时长加 `500ms` delay 实际会在 T+600ms 切换，本基线按要求改为 T+500ms。不写 JavaScript，不设置 `scrollLeft`，不新增脚本定时器。
4. 500ms 只延迟吸附能力，不延迟屏幕几何；用户在此期间仍可横向滑动，开启 snap 后继续保持整屏吸附。

该顺序是当前无远程调试、无 JavaScript 的可验证规避方案，不等同于已证明微信内部 bug 的唯一根因；若真机仍出现 T+500ms 后随机跳屏，应继续记录发生时刻和当前屏，不改回“初始即 mandatory”。

**纵向布局**：卡面固定为 360 × 680，`.content` 保持普通文档流，使用原有 `margin-top: 20px`。人工截图验证显示，微信已经把 body 的可视起点放在原生顶部栏之后，不能再把顶部栏高度加到卡面上，否则会把卡片整体向下推。`.deck` 使用视口高度并隐藏纵向溢出，`.screen` 不设置 `height:100%` 与 `overflow:hidden`，避免微信 WebView 在百分比高度链异常时把整屏裁成空白。屏幕高度不足时，卡片底部按固定尺寸被视口裁切，不产生页面纵向滚动。

### 微信顶部覆盖与纵向滚动

微信聊天窗口为网页提供的可视区域已经避开了原生顶部栏。人工截图中，红色 html 区位于绿色 body 区之前，说明 body 起点本身已经向下偏移；卡面只需要保留原有 20px 上边距。红色和绿色仅属于诊断样例的背景，不是正式卡片配色要求。

当前基线保留 `.content` 的普通文档流和 `margin-top:20px`。不再把原生顶部栏高度重复写入网页坐标；这样卡片仍固定为 360 × 680，并从 body 可视起点向下 20px 开始。

纵向滚动是独立问题：`html`、`body` 和 `.deck` 同时阻止纵向滚动，`.deck` 只保留横向滚动。`.screen` 保持可见溢出，由 `.deck` 的 `overflow-y:hidden` 统一裁切，避免 `.screen` 自身再建立一层可能把卡面裁空的高度边界。

### 无 JS 下的指示点原理（必须理解，否则会改错）

指示点**不是**一份固定组件靠脚本改状态，而是**每一屏各带一份**，且每份里都是「本屏对应的那颗实心、其余空心」。滑到哪一屏，视野里出现的就是那一份——**状态不需要读取，而是随屏一起被滑进来**。

设当前页为 i（从 1 开始），总页数为 N。直接在每张卡片内写出全部指示点。增删或重排后，逐屏更新页码、圆点数量和实心位置。

| 总页数 | 每屏指示点 | 当前页定位 |
| --- | --- | --- |
| 1～16 | N 颗，直径 7px，间距 9px | 第 i 颗实心 |
| 17～24 | N 颗，使用 `.compact`，直径 6px，间距 5px | 第 i 颗实心 |
| 25 及以上 | 使用 `.window`，只显示相邻 9 颗，并显示页码和总数 | 起始页为 `min(max(1, i - 4), N - 8)`，第 `i - 起始页 + 1` 颗实心 |

`.dots` 留在 `.content` 内部，相对卡面底边定位，不接受点击。圆点、目录和页码仅作提示。页面不需要脚本、运行时状态或跳转按钮。

### 内容样式

- `.q` 放题眉，`.a` 写简明结论或标题，`.p` 写支撑段落，`.hint` 只放首屏。单页无需翻页提示。
- `.lead` 放小标题，`.note` 说明不确定性或验证方法，`.src` 以纯文本列出来源。
- 报告可选用 `.metrics` 展示统计，`.index-row` 排目录，`.quote` 和 `cite` 排引文与署名，`.rank` 排双榜。参阅模板中的样式。
- `<title>` 用本次内容的短标题。每屏均应独立可读。

### 样式约定（沿用基线，非强制固定）

- 主色墨绿 `#1f6f54`，正文 15px / 行高 1.8，字号只用少量档位。
- 结论行用大字（约 26px），题眉用浅灰小字，出处用 12px。
- 屏背景用浅绿渐变、卡面纯白（360 × 680，圆角 14px ），每屏各自成一块视觉单元。
- 卡面纵向排布：**顶部对齐 + 原有上边距**（`.content` 的 `margin-top: 20px`），卡面下半部是卡面自身的留白；不得改成底部对齐或垂直填满。
- 常规指示点：直径 7px 圆形，间距 9px，**距卡面底边 `bottom: 24px`**（与卡面自身 24px 内边距同一条线）；空心为 1px 浅灰描边 + 透明填充，实心为 `#1f6f54` 填充。
- **`bottom` 里那个 24px 是唯一需要调的距离旋钮**：`.dots` 以 `.content`（卡面）为定位基准，`bottom` 越大圆点越靠上、离卡面底边越远。
- 卡面给圆点预留了 `padding-bottom: 56px`，故圆点不会压到正文；调整 `bottom` 时只要别越出这段留白即可（可用范围大致 0～48px）。
- 全部走 CSS 类选择器即可——目标是微信内置浏览器，`<style>` 直接生效，**无需**为公众号编辑器的白名单做行内化。

### 自检清单（静态校验）

将 `f` 设为本次 HTML 成品的实际路径，逐条做只读检查，条件允许时补充浏览器预览。

```bash
# 1) 零 JS：应为 0（注意前面要带空白，否则 content= 会被 on[a-z]+= 误伤）
grep -c -E '<script|[[:space:]]on[a-z]+=' "$f"
# 2) 零外链：应为 0
grep -c -E "<link|@import|href=" "$f"
# 3) 无残留占位符：应为 0
#    先剔除 <style> 块：单行 CSS 规则（如 .deck::-webkit-scrollbar { … }）
#    与含花括号的 CSS 注释都会形如 {…}，不剔除就会误报
sed '/<style>/,/<\/style>/d' "$f" | grep -c -E '\{[^}]*\}'
# 4) 横滑吸附三要素与首帧延迟：
#    .screen 的 align / stop 各应为 1；mandatory 为 1（to），none 为 2（.deck + from）
#    必须锚定行首：注释里也写了这些词，直接 grep 词会数到多条而误判
grep -c -E '^[[:space:]]*scroll-snap-type: x mandatory' "$f"
grep -c -E '^[[:space:]]*scroll-snap-type: none' "$f"
grep -c -E '^[[:space:]]*scroll-snap-align' "$f"
grep -c -E '^[[:space:]]*scroll-snap-stop' "$f"
grep -c -E '^[[:space:]]*animation: enable-snap-later 500ms step-end both;' "$f"
# 4b) 带前缀的初始化 / 最终状态：none 为 2，mandatory 为 1
grep -c -E '^[[:space:]]*-webkit-scroll-snap-type: none' "$f"
grep -c -E '^[[:space:]]*-webkit-scroll-snap-type: x mandatory' "$f"
# 4c) 所有屏几何从首帧起稳定：flex / width 各应命中；需核对关键帧只切换 snap
grep -c -E '^[[:space:]]*flex: 0 0 100%;' "$f"
grep -c -E '^[[:space:]]*width: 100%;' "$f"
# 5) 滑轨应为 1，屏、卡面、指示点组和实心点各应为 N
grep -o 'class="deck"' "$f" | wc -l
grep -o '<section class="screen"' "$f" | wc -l
grep -o 'class="content"' "$f" | wc -l
grep -oE 'class="dots( compact| window)?"' "$f" | wc -l
grep -o 'class="dot on"' "$f" | wc -l
# 6) 按屏序对照上表，检查每组圆点数量、实心位置和长报告的页码
grep -nE '<section class="screen"|class="dots( compact| window)?"|class="dot( on)?"|class="page-count"' "$f"
# 7) 禁缩放 + 铺满视口：应命中
grep -c "maximum-scale=1.0" "$f"
grep -c "user-scalable=no" "$f"
grep -c "viewport-fit=cover" "$f"
# 8) 版心 360 × 680：各应为 1
grep -c "width: 360px" "$f"
grep -c "height: 680px" "$f"
# 8b) 全页固定 px 宽度应人工核对，避免新增无关固定宽度
grep -c -E '(^|[^-])width: [0-9]+px' "$f"
grep -n -E '(^|[^-])width: [0-9]+px' "$f"
# 8c) 卡面保持普通文档流，并使用原有上边距
grep -c -E '^[[:space:]]*margin: 20px auto 0;' "$f"
# 9) 页面自身不滚动（滚动只属于 .deck）：html/body 与 .deck 应阻止纵向滚动
grep -c -E '^[[:space:]]*overflow: hidden;' "$f"
grep -c -E '^[[:space:]]*overflow-y: hidden;' "$f"
# 9b) 避免微信 WebView 将百分比高度链裁成空白
grep -c -E '^[[:space:]]*height: 100%;' "$f"
grep -c -E '^[[:space:]]*height: 100vh;' "$f"
grep -c -E '^[[:space:]]*display: flow-root;' "$f"
```

另需确认：`<title>` 已替换、标签闭合、**逐屏核对每份 `.dots` 的实心位置**、**`.dots` 确实嵌在 `.content` 内部**（grep 数不出嵌套层级，若被挪到 `.content` 外就会变成相对屏幕底边）。同时核对 `.deck` 初始为 `none`、关键帧只切换 snap 且在 `to` 开启 `x mandatory`；减少动态效果设置只能关闭 `.hint` 动画，不能关闭 `.deck` 的初始化动画。模板保留占位符是预期行为，实际产物不得残留。

## 注意事项

- `assets/template.html` 是唯一真源与当前基线。0.0.7 取消固定屏数，四屏仅用于演示。保留此前的布局约束：`html`、`body` 与 `.deck` 阻止纵向滚动；`.screen` 避免百分比高度链和自身裁剪；`.content` 保持普通文档流并使用原有 `margin-top: 20px`；人工截图已确认不应重复叠加微信原生顶部栏高度；所有屏从首帧完整布局，`.deck` 首帧关闭 snap，T+500ms 再开启 `x mandatory`。这些不是生成页面时临时追加的代码。常规执行中不得改写模板（包括不再往里放示例内容）；只有明确进行样式迭代时，才同步更新模板、本文档版本和本节说明。
- 基线的 `<style>` 里有一行 `* { overflow-anchor: none; }`，用于关闭浏览器的**滚动锚定**（scroll anchoring）。它是 CSS 属性，**没有 meta 头可用**；且 Safari / iOS 直到 Safari 27 / iOS 27（2026-09-14）才支持该特性，**更早的 iOS 上它是空操作**。加它的动机是排查「打开时不在第 1 屏」，该因果**未确证**——不要对外宣称问题已修复，也不要因为「看不出效果」就擅自删掉。
- **UUID 只用于避免文件重名**：实机已观察到不同 UUID 的新文件也会随机从非第一屏开始，因此不能把换名当成修复，也不能据此断言是缓存或上一次退出位置恢复。延迟开启 snap 后的反馈支持初始化吸附时序是关键线索，微信内部具体竞态与恢复机制仍未确证。
- **桌面预览的已知摩擦**：`.deck` 隐藏了滚动条（手机端横条会破坏卡面观感）。在桌面浏览器里请用触控板左右滑，或 `Shift + 滚轮`；鼠标滚轮单独滚是纵向的，不会翻屏。这是预期行为，不是缺陷。
- **卡片固定尺寸**：卡面为固定 `360 × 680`，顶部通过 `margin-top: 20px` 对齐；页面不设置纵向滚动兜底，也不添加底部外部 padding。`.deck` 负责视口裁切，`.screen` 不得恢复 `height:100%` + `overflow:hidden` 的组合。
- 本工作流的产物**不是**公众号文章，不要套用公众号「样式白名单 / 图片占位交人替换 / 复制时避开灰色背景」那一套；那些约束与本文档无关。
- 图片以 `[图片：xxx]` 占位并由人工替换、需要人工在微信后台操作等环节，属人工边界。
- **真机整屏吸附手感**（跟手程度、一次是否只翻一屏、圆点是否贴在卡面底边内侧、卡面顶部对齐与上边距是否合适、窄屏是否需要屏内纵向滚动）只能由人在微信里打开确认，属人工边界，应通过 `use` 通道交人。
- 浏览器预览可用于检查文字换行、遮挡、圆点位置和横滑。浏览器测试不能替代微信真机确认。若环境无法启动浏览器，报告静态检查范围，不擅自关闭沙箱。
