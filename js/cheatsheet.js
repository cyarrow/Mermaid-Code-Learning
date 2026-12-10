/* 語法速查：每張卡片都是可直接執行的最小範例 */
window.CHEATS = [
/* ---------- 基本 ---------- */
{ cat: '基本設定', title: '加上標題', desc: '用 frontmatter 在圖表上方加標題', code: `---
title: 我的圖表
---
flowchart LR
    A --> B` },
{ cat: '基本設定', title: '切換主題', desc: 'default / neutral / dark / forest / base', notion: '開頭 --- 的 config 在 Notion 無效，請改用 %%{init}%%', code: `---
config:
  theme: forest
---
flowchart LR
    A --> B --> C` },
{ cat: '基本設定', title: '手繪風格', desc: 'look: handDrawn（v11 起支援）', notion: '開頭 --- 的 config 在 Notion 無效，請改用 %%{init}%%', code: `---
config:
  look: handDrawn
---
flowchart LR
    A[草圖] --> B[手繪]` },
{ cat: '基本設定', title: 'init 指令', desc: '放在第一行；Notion 只認這種設定寫法', notion: true, code: `%%{init: {'theme':'neutral'}}%%
flowchart LR
    A --> B` },
{ cat: '基本設定', title: '註解', desc: '以 %% 開頭的整行會被忽略', code: `flowchart LR
    %% 這行不會顯示
    A --> B` },
{ cat: '基本設定', title: '自訂主題色', desc: 'base 主題搭配 themeVariables', notion: '開頭 --- 的 config 在 Notion 無效，請改用 %%{init}%%', code: `---
config:
  theme: base
  themeVariables:
    primaryColor: "#dbeafe"
    lineColor: "#c1121f"
---
flowchart LR
    A --> B` },

/* ---------- 文字與換行 ---------- */
{ cat: '文字與換行', title: '節點內換行', desc: '<br> 強制換行（網址、長英文一定要用）', notion: true, code: `flowchart LR
    A[第一行<br>第二行] --> B["https://example.com/<br>long/path"]` },
{ cat: '文字與換行', title: '連線文字換行', desc: '|...<br>...| 線上文字也能換行', notion: true, code: `flowchart LR
    A -->|上半句<br>下半句| B` },
{ cat: '文字與換行', title: 'Markdown 字串換行', desc: '"`...`" 裡直接按 Enter 換行', notion: true, code: 'flowchart LR\n    A["`第一行\n第二行`"]' },
{ cat: '文字與換行', title: '自動換行寬度', desc: 'flowchart.wrappingWidth（預設 200）', code: '%%{init: {"flowchart": {"wrappingWidth": 100}}}%%\nflowchart LR\n    A["`這段文字超過一百像素就會自動換行`"]' },
{ cat: '文字與換行', title: '循序圖訊息換行', desc: '<br/> 手動換行（訊息與 Note 都可以）', notion: true, code: `sequenceDiagram
    A->>B: 第一行<br/>第二行
    Note right of B: 註記<br/>換行` },
{ cat: '文字與換行', title: '循序圖自動換行', desc: 'sequence.wrap: true（預設不換行）', code: `%%{init: {"sequence": {"wrap": true, "width": 140}}}%%
sequenceDiagram
    A->>B: 這是一則很長很長的訊息會自動換行` },
{ cat: '文字與換行', title: 'wrap 簡寫', desc: '第一行放 %%{wrap}%% 開啟循序圖自動換行', notion: true, code: `%%{wrap}%%
sequenceDiagram
    A->>B: This is a long message that wraps automatically` },
{ cat: '文字與換行', notion: true, title: '特殊字元', desc: '#quot; " · #35; # · #59; ; · #lt; < · #gt; >', code: `flowchart LR
    A["#quot;引號#quot; #35;編號 a#lt;b"]` },
{ cat: '文字與換行', notion: true, title: 'Unicode 符號', desc: '#十進位碼; 例如 #9829; ♥、#10004; ✔', code: `flowchart LR
    A["完成 #10004;"] --> B["喜歡 #9829;"]` },

/* ---------- 流程圖 ---------- */
{ cat: '流程圖', title: '方向', desc: 'TD/TB 上→下、BT 下→上、LR 左→右、RL 右→左', code: `flowchart LR
    A --> B --> C` },
{ cat: '流程圖', title: '方形與圓角', desc: '[ ] 方形、( ) 圓角、([ ]) 體育場', code: `flowchart LR
    A[方形] --> B(圓角) --> C([體育場])` },
{ cat: '流程圖', title: '判斷菱形', desc: '{ } 菱形常用於是／否判斷', code: `flowchart TD
    A{下雨?} -->|是| B[帶傘]
    A -->|否| C[出門]` },
{ cat: '流程圖', title: '資料庫與子程序', desc: '[( )] 圓柱、[[ ]] 子程序', code: `flowchart LR
    A[[載入模組]] --> B[(資料庫)]` },
{ cat: '流程圖', title: '圓形與雙圓', desc: '(( )) 圓形、((( ))) 雙圓', code: `flowchart LR
    A((起點)) --> B(((終點)))` },
{ cat: '流程圖', title: '六角形與旗幟', desc: '{{ }} 六角形、> ] 旗幟', code: `flowchart LR
    A{{準備}} --> B>旗幟]` },
{ cat: '流程圖', title: '平行四邊形與梯形', desc: '[/ /] [\\ \\] [/ \\] [\\ /]', code: `flowchart LR
    A[/輸入/] --> B[\\輸出\\] --> C[/梯形\\] --> D[\\倒梯形/]` },
{ cat: '流程圖', notion: true, title: '新形狀語法', desc: 'A@{ shape: 名稱, label: "文字" }（v11.3+）', code: `flowchart LR
    A@{ shape: doc, label: "文件" } --> B@{ shape: cloud, label: "雲" }` },
{ cat: '流程圖', title: '實線／虛線／粗線', desc: '--> 、-.-> 、==>', code: `flowchart LR
    A --> B -.-> C ==> D` },
{ cat: '流程圖', title: '無箭頭連線', desc: '--- 、-.- 、===', code: `flowchart LR
    A --- B -.- C === D` },
{ cat: '流程圖', title: '特殊結尾', desc: '--o 圓點、--x 叉叉、<--> 雙向', code: `flowchart LR
    A --o B --x C <--> D` },
{ cat: '流程圖', title: '線上文字', desc: '-->|文字| 或 -- 文字 -->', code: `flowchart LR
    A -->|是| B
    A -- 否 --> C` },
{ cat: '流程圖', title: '一對多連線', desc: '用 & 同時連多個節點', code: `flowchart TD
    A --> B & C & D` },
{ cat: '流程圖', title: '子圖', desc: 'subgraph 標題 ... end', code: `flowchart LR
    subgraph 第一組
        A --> B
    end
    subgraph 第二組
        C --> D
    end
    B --> C` },
{ cat: '流程圖', title: '單一節點樣式', desc: 'style ID 屬性:值', code: `flowchart LR
    A --> B
    style A fill:#fde2e4,stroke:#c1121f,stroke-width:2px` },
{ cat: '流程圖', title: '樣式類別', desc: 'classDef 定義、::: 套用', code: `flowchart LR
    A:::hot --> B:::cold
    classDef hot fill:#fecaca,stroke:#b91c1c
    classDef cold fill:#bfdbfe,stroke:#1d4ed8` },
{ cat: '流程圖', title: '連線樣式', desc: 'linkStyle 編號（從 0 開始）', code: `flowchart LR
    A --> B --> C
    linkStyle 1 stroke:#c1121f,stroke-width:3px` },
{ cat: '流程圖', title: 'Markdown 文字', desc: '用 "` `" 包住可用粗體、斜體與換行', code: 'flowchart LR\n    A["`**粗體** 與 *斜體*\n可以換行`"] --> B' },
{ cat: '流程圖', title: '點擊連結', desc: 'click ID "網址"（需允許互動）', code: `flowchart LR
    A[官方文件]
    click A "https://mermaid.js.org" _blank` },

/* ---------- 循序圖 ---------- */
{ cat: '循序圖', title: '參與者', desc: 'participant 方框、actor 小人、as 別名', code: `sequenceDiagram
    actor U as 使用者
    participant S as 系統
    U->>S: 登入` },
{ cat: '循序圖', title: '箭頭種類', desc: '->> 請求、-->> 回應、-x 失敗、-) 非同步', code: `sequenceDiagram
    A->>B: 請求
    B-->>A: 回應
    A-xB: 失敗
    A-)B: 非同步` },
{ cat: '循序圖', title: '自動編號', desc: 'autonumber', code: `sequenceDiagram
    autonumber
    A->>B: 第一步
    B->>C: 第二步` },
{ cat: '循序圖', title: '註記', desc: 'Note left of / right of / over', code: `sequenceDiagram
    A->>B: 嗨
    Note right of B: 思考中
    Note over A,B: 跨兩者的註記` },
{ cat: '循序圖', title: '啟動長條', desc: '+ 啟動、- 結束', code: `sequenceDiagram
    A->>+B: 請求
    B-->>-A: 回應` },
{ cat: '循序圖', title: '迴圈 loop', desc: 'loop 說明 ... end', code: `sequenceDiagram
    loop 每秒
        A->>B: 心跳
    end` },
{ cat: '循序圖', title: '條件 alt', desc: 'alt / else / end', code: `sequenceDiagram
    A->>B: 登入
    alt 成功
        B-->>A: Token
    else 失敗
        B-->>A: 錯誤
    end` },
{ cat: '循序圖', title: '可選 opt', desc: 'opt 條件 ... end', code: `sequenceDiagram
    A->>B: 結帳
    opt 有優惠券
        B->>B: 折扣
    end` },
{ cat: '循序圖', title: '平行 par', desc: 'par / and / end', code: `sequenceDiagram
    par 寄信
        A->>B: Email
    and 簡訊
        A->>C: SMS
    end` },
{ cat: '循序圖', title: '背景色', desc: 'rect rgb(...) ... end', code: `sequenceDiagram
    rect rgb(220, 235, 255)
    A->>B: 重點區塊
    end` },
{ cat: '循序圖', title: '參與者分組', desc: 'box 名稱 ... end', code: `sequenceDiagram
    box 前端
    participant A
    end
    box 後端
    participant B
    participant C
    end
    A->>B: 呼叫
    B->>C: 查詢` },

/* ---------- 類別圖 ---------- */
{ cat: '類別圖', title: '類別與成員', desc: '+ public、- private、# protected', code: `classDiagram
    class User {
        +String name
        -String password
        +login() bool
    }` },
{ cat: '類別圖', title: '繼承與實作', desc: '<|-- 繼承、<|.. 實作', code: `classDiagram
    Animal <|-- Dog
    Flyable <|.. Bird` },
{ cat: '類別圖', title: '組合與聚合', desc: '*-- 組合、o-- 聚合', code: `classDiagram
    Car *-- Engine
    Team o-- Player` },
{ cat: '類別圖', title: '關聯與數量', desc: '"1" --> "*" 加上數量', code: `classDiagram
    Teacher "1" --> "*" Student : 教導` },
{ cat: '類別圖', title: '介面標註', desc: '<<interface>> 等型別標註', code: `classDiagram
    class Repo {
        <<interface>>
        +save()
    }` },

/* ---------- 狀態圖 ---------- */
{ cat: '狀態圖', title: '開始與結束', desc: '[*] 表示起點與終點', code: `stateDiagram-v2
    [*] --> 開機
    開機 --> [*]` },
{ cat: '狀態圖', title: '轉換事件', desc: 'A --> B : 事件', code: `stateDiagram-v2
    關 --> 開 : 按下
    開 --> 關 : 再按` },
{ cat: '狀態圖', title: '巢狀狀態', desc: 'state 名稱 { ... }', code: `stateDiagram-v2
    [*] --> 運作
    state 運作 {
        [*] --> 慢
        慢 --> 快
    }` },
{ cat: '狀態圖', title: '分支點', desc: 'state c <<choice>>', code: `stateDiagram-v2
    state 判斷 <<choice>>
    [*] --> 判斷
    判斷 --> 通過 : 分數>=60
    判斷 --> 不通過 : 分數<60` },
{ cat: '狀態圖', title: '平行狀態', desc: '在巢狀中用 -- 分隔', code: `stateDiagram-v2
    state 播放 {
        [*] --> 影像
        --
        [*] --> 聲音
    }` },

/* ---------- ER ---------- */
{ cat: 'ER 圖', title: '一對多', desc: '||--o{ 一個對零或多個', code: `erDiagram
    USER ||--o{ POST : 撰寫` },
{ cat: 'ER 圖', title: '一對一與多對多', desc: '||--|| 、}o--o{', code: `erDiagram
    PERSON ||--|| PASSPORT : 擁有
    STUDENT }o--o{ COURSE : 選修` },
{ cat: 'ER 圖', title: '欄位與鍵', desc: '型別 名稱 PK/FK/UK "說明"', code: `erDiagram
    USER {
        int id PK
        string email UK "登入用"
        int team_id FK
    }` },

/* ---------- 甘特圖 ---------- */
{ cat: '甘特圖', title: '基本甘特圖', desc: 'dateFormat、section、任務', code: `gantt
    dateFormat YYYY-MM-DD
    section 階段一
        任務A :a1, 2026-03-01, 5d
        任務B :after a1, 3d` },
{ cat: '甘特圖', title: '任務狀態', desc: 'done / active / crit / milestone', code: `gantt
    dateFormat YYYY-MM-DD
    完成 :done, 2026-03-01, 2d
    進行中 :active, 2026-03-03, 2d
    關鍵 :crit, 2026-03-05, 2d
    里程碑 :milestone, 2026-03-07, 0d` },
{ cat: '甘特圖', title: '排除假日', desc: 'excludes weekends', code: `gantt
    dateFormat YYYY-MM-DD
    excludes weekends
    工作 :2026-03-06, 3d` },

/* ---------- 數據圖 ---------- */
{ cat: '數據圖表', title: '圓餅圖', desc: 'pie showData', code: `pie showData
    title 喜歡的水果
    "蘋果" : 40
    "香蕉" : 25
    "芒果" : 35` },
{ cat: '數據圖表', title: '象限圖', desc: 'quadrantChart，座標 0~1', code: `quadrantChart
    x-axis 低 --> 高
    y-axis 低 --> 高
    quadrant-1 優先
    A: [0.8, 0.7]
    B: [0.2, 0.4]` },
{ cat: '數據圖表', title: '長條＋折線', desc: 'xychart-beta 的 bar 與 line', code: `xychart-beta
    x-axis ["Q1", "Q2", "Q3", "Q4"]
    y-axis 0 --> 50
    bar [20, 35, 30, 45]
    line [20, 35, 30, 45]` },
{ cat: '數據圖表', title: '桑基圖', desc: 'sankey-beta，每行 來源,目標,數值（標籤目前只支援英文）', code: `sankey-beta

Power,Home,40
Power,Industry,60` },
{ cat: '數據圖表', title: '雷達圖', desc: 'radar-beta', code: `radar-beta
    axis a["速度"], b["力量"], c["耐力"]
    curve x["選手"]{3, 4, 5}
    max 5` },

/* ---------- 結構 ---------- */
{ cat: '心智圖與時間軸', title: '心智圖', desc: '以縮排表示層級', code: `mindmap
  root((主題))
    想法一
      細節
    想法二` },
{ cat: '心智圖與時間軸', title: '心智圖形狀', desc: '[方] (圓角) ((圓)) ))爆炸(( {{六角}}', code: `mindmap
  root((中心))
    a[方形]
    b(圓角)
    c))爆炸((
    d{{六角形}}` },
{ cat: '心智圖與時間軸', title: '時間軸', desc: '時間點 : 事件 : 事件', code: `timeline
    title 歷程
    2024 : 開始學習
    2025 : 熟練 : 分享
    2026 : 精通` },
{ cat: '心智圖與時間軸', notion: true, title: '看板', desc: 'kanban，欄位下縮排卡片', code: `kanban
  todo[待辦]
    a[寫文件]
  done[完成]
    b[開會]` },

/* ---------- Git / 其他 ---------- */
{ cat: 'Git 與其他', title: 'Git 分支與合併', desc: 'branch / checkout / merge', code: `gitGraph
    commit
    branch dev
    commit
    checkout main
    merge dev` },
{ cat: 'Git 與其他', title: 'Git 標籤', desc: 'commit id / tag / type', code: `gitGraph
    commit id: "init"
    commit tag: "v1.0" type: HIGHLIGHT` },
{ cat: 'Git 與其他', title: '使用者旅程', desc: '任務: 分數(1-5): 參與者', code: `journey
    title 購物體驗
    section 逛街
        挑選: 4: 我
        結帳: 2: 我, 店員` },
{ cat: 'Git 與其他', title: '方塊圖', desc: 'block-beta，columns 控制欄數', code: `block-beta
    columns 3
    a b c
    d["跨三欄"]:3` },
{ cat: 'Git 與其他', title: '架構圖', desc: 'architecture-beta', code: `architecture-beta
    service web(internet)[Web]
    service db(database)[DB]
    web:R --> L:db` },
{ cat: 'Git 與其他', title: '封包圖', desc: 'packet-beta，位元範圍: "名稱"', code: `packet-beta
    0-15: "來源埠"
    16-31: "目的埠"
    32-63: "序號"` },
];
