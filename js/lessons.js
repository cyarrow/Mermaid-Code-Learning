/* 課程資料：每一課有說明、語法重點、可編輯範例與練習任務 */
window.LESSONS = [
{
  id: 'intro', group: '入門', title: '認識 Mermaid',
  intro: `<p>Mermaid 是一種「用文字畫圖」的語法：你寫幾行像 Markdown 一樣的文字，它就自動排版成流程圖、循序圖、甘特圖等圖表。好處是圖表可以放進 Git 做版本控制、修改時不必重拉線條。</p>
<p>你可以在這些地方直接使用 Mermaid：GitHub／GitLab 的 Markdown、Notion、Obsidian、Typora、VS Code 外掛、Confluence（Notion：輸入 <code>/code</code> 建立程式碼區塊，語言選 Mermaid，再切到「預覽」或「分割」），或官方的線上編輯器 <a href="https://mermaid.live" target="_blank" rel="noopener">mermaid.live</a>。在 Markdown 中，用 <code>\`\`\`mermaid</code> 開頭、<code>\`\`\`</code> 結尾包住程式碼即可。</p>
<p>每一段 Mermaid 都以「圖表類型」開頭，例如 <code>flowchart</code>、<code>sequenceDiagram</code>，接著每行描述一個元素或關係。右邊的範例可以直接修改，預覽會即時更新。</p>`,
  points: [
    ['flowchart LR', '第一行宣告圖表類型與方向'],
    ['A --> B', '每一行描述一個關係'],
    ['%% 註解', '以 %% 開頭的行是註解，不會顯示'],
  ],
  examples: [
    { label: '第一張圖', code: `flowchart LR
    A[寫文字] --> B[Mermaid 解析]
    B --> C[自動產生圖表]
    %% 試著把 LR 改成 TD 看看` },
    { label: 'Markdown 中的寫法', code: `flowchart TD
    md["在 Markdown 檔案中寫：
\`\`\`mermaid
flowchart TD
  A --> B
\`\`\`"] --> gh[GitHub 自動顯示成圖表]` },
  ],
  tasks: ['把方向 LR 改成 TD（由上而下）', '新增一行 C --> D[分享給朋友]', '在任一行前面加上 %% 讓它變成註解'],
},
{
  id: 'flow-basic', group: '流程圖', title: '流程圖：方向與節點',
  intro: `<p>流程圖以 <code>flowchart</code>（或舊寫法 <code>graph</code>）開頭，後面接方向：</p>
<p><b>TD／TB</b> 由上到下、<b>BT</b> 由下到上、<b>LR</b> 由左到右、<b>RL</b> 由右到左。</p>
<p>每個節點有一個 <b>ID</b> 與一段 <b>顯示文字</b>：<code>A[早上起床]</code> 中 <code>A</code> 是 ID、方括號內是文字。之後再提到同一個節點時，只要寫 ID 即可。文字中若有特殊符號（括號、引號等），請用雙引號包起來：<code>A["函式 f(x)"]</code>。</p>`,
  points: [
    ['flowchart TD', '由上到下（Top → Down）'],
    ['flowchart LR', '由左到右（Left → Right）'],
    ['A[文字]', 'ID 為 A、顯示「文字」的節點'],
    ['A["f(x)"]', '含特殊符號時用引號包住'],
    ['A --> B --> C', '可以串成一行'],
    ['A & B --> C', '用 & 一次連多個節點'],
  ],
  examples: [
    { label: '早晨流程', code: `flowchart TD
    A[早上起床] --> B[刷牙洗臉]
    B --> C[吃早餐]
    C --> D[出門上班]` },
    { label: '串接與 &', code: `flowchart LR
    買菜 & 洗菜 --> 煮飯 --> 吃飯
    吃飯 --> 洗碗 & 休息` },
  ],
  tasks: ['在 D 之後加上 E[打卡]', '把方向改成 LR', '用 & 讓「A」同時連到兩個節點'],
},
{
  id: 'flow-shape', group: '流程圖', title: '流程圖：節點形狀',
  intro: `<p>不同的括號代表不同形狀。最常用的是：方形 <code>[ ]</code> 表示步驟、菱形 <code>{ }</code> 表示判斷、圓角 <code>( )</code> 表示開始／結束、圓柱 <code>[( )]</code> 表示資料庫。</p>
<p>v11.3 起還有新寫法 <code>A@{ shape: doc, label: "文件" }</code>，提供 30 多種形狀（如 doc、cloud、bolt、hourglass 等）。</p>`,
  points: [
    ['A[方形]', '一般步驟'], ['A(圓角)', '開始／結束'], ['A([體育場])', '終端'],
    ['A[[子程序]]', '子程序'], ['A[(資料庫)]', '資料庫'], ['A((圓形))', '連接點'],
    ['A>旗幟]', '非對稱旗幟'], ['A{菱形}', '判斷'], ['A{{六角形}}', '準備'],
    ['A[/平行四邊形/]', '輸入／輸出'], ['A[/梯形\\]', '手動操作'], ['A(((雙圓)))', '終止'],
    ['A@{ shape: doc }', 'v11.3+ 新形狀語法'],
  ],
  examples: [
    { label: '所有經典形狀', code: `flowchart LR
    a[方形] --- b(圓角) --- c([體育場]) --- d[[子程序]]
    e[(資料庫)] --- f((圓形)) --- g>旗幟] --- h{菱形}
    i{{六角形}} --- j[/平行四邊形/] --- k[\\反向平行\\] --- l[/梯形\\]
    m[\\倒梯形/] --- n(((雙圓)))` },
    { label: '登入判斷', code: `flowchart TD
    S([開始]) --> I[/輸入帳號密碼/]
    I --> C{密碼正確?}
    C -->|是| H[進入首頁]
    C -->|否| I
    H --> DB[(寫入登入紀錄)]
    DB --> E([結束])` },
    { label: '新形狀語法', code: `flowchart LR
    A@{ shape: doc, label: "需求文件" } --> B@{ shape: cloud, label: "雲端" }
    B --> C@{ shape: hourglass, label: "等待" }
    C --> D@{ shape: bolt, label: "觸發" }
    D --> E@{ shape: cyl, label: "資料庫" }` },
  ],
  tasks: ['把「進入首頁」改成六角形', '在判斷「否」的分支加上 X[(錯誤紀錄)]', '用新語法做一個 shape: notch-rect 的節點'],
},
{
  id: 'flow-link', group: '流程圖', title: '流程圖：連線與文字',
  intro: `<p>連線的寫法決定線條樣式：<code>--></code> 箭頭、<code>---</code> 無箭頭、<code>-.-></code> 虛線、<code>==></code> 粗線。在線上加文字有兩種寫法：<code>A -- 文字 --> B</code> 或 <code>A -->|文字| B</code>。</p>
<p>多加幾個 <code>-</code> 可以讓線條變長（跨越更多層級），例如 <code>A ----> B</code>。</p>`,
  points: [
    ['A --> B', '實線箭頭'], ['A --- B', '實線無箭頭'], ['A -.-> B', '虛線箭頭'],
    ['A ==> B', '粗線箭頭'], ['A --o B', '圓點結尾'], ['A --x B', '叉叉結尾'],
    ['A <--> B', '雙向箭頭'], ['A -->|文字| B', '線上加文字'], ['A ~~~ B', '隱形連線（只影響排版）'],
    ['A ----> B', '加長的連線'],
  ],
  examples: [
    { label: '所有線條', code: `flowchart LR
    A --> B
    B --- C
    C -.-> D
    D ==> E
    E -- 文字 --> F
    F -->|也可以這樣| G
    G --o H
    H --x I
    I <--> J` },
    { label: '請假審核', code: `flowchart TD
    A[提出請假] --> B{主管審核}
    B -->|核准| C[通知人資]
    B -.->|退回| A
    C ==> D[完成]
    B -- 超過 3 天 --> E{經理審核}
    E -->|核准| C` },
  ],
  tasks: ['把「退回」改成實線', '在 D 後面加一條 --x 結尾的線', '試試 A ~~~ B 隱形連線的效果'],
},
{
  id: 'flow-style', group: '流程圖', title: '流程圖：子圖與樣式',
  intro: `<p><code>subgraph 名稱 ... end</code> 可以把節點框成一組，子圖之間也能互相連線，子圖內還能用 <code>direction LR</code> 指定方向。</p>
<p>樣式有三種方式：<code>style ID 屬性</code> 單獨設定一個節點；<code>classDef 類名 屬性</code> 定義樣式類別，再用 <code>class A,B 類名</code> 或 <code>A:::類名</code> 套用；<code>linkStyle 編號 屬性</code> 設定第幾條連線（從 0 開始）。</p>`,
  points: [
    ['subgraph 標題 ... end', '框成子圖'], ['subgraph id [標題]', '子圖 ID 與標題'],
    ['direction LR', '子圖內的方向'], ['style A fill:#f9f,stroke:#333', '單一節點樣式'],
    ['classDef red fill:#fdd', '定義樣式類別'], ['class A,B red', '套用類別'],
    ['A:::red', '簡寫套用'], ['linkStyle 0 stroke:red', '第 0 條線的樣式'],
    ['click A "https://..."', '點擊節點開連結'],
  ],
  examples: [
    { label: '前後端架構', code: `flowchart TB
    subgraph FE [前端]
        UI[網頁介面] --> Call[API 呼叫]
    end
    subgraph BE [後端]
        direction LR
        Server[伺服器] --> DB[(資料庫)]
    end
    Call --> Server
    classDef warm fill:#ffe4e1,stroke:#c1121f,stroke-width:2px
    class UI,Server warm
    style DB fill:#dbeafe,stroke:#0b4f8a
    linkStyle 2 stroke:#c1121f,stroke-width:3px` },
    { label: ':::簡寫', code: `flowchart LR
    A:::ok --> B:::warn --> C:::bad
    classDef ok fill:#d1fae5,stroke:#059669
    classDef warn fill:#fef3c7,stroke:#d97706
    classDef bad fill:#fee2e2,stroke:#dc2626` },
  ],
  tasks: ['新增一個 subgraph 叫「第三方服務」', '定義 classDef cool 並套用到 DB', '用 linkStyle 把第 0 條線改成虛線（stroke-dasharray:5）'],
},
{
  id: 'text', group: '文字與換行', title: '文字換行與特殊字元',
  intro: `<p>格子裡的文字太長時，Mermaid 不一定會幫你換行：</p>
<p><b>流程圖</b>超過約 200px 會自動換行，但英文要有空格才能斷行，<b>網址或沒有空格的長英文不會斷</b>；<b>循序圖的訊息預設完全不換行</b>，整張圖會被撐得很寬；<b>甘特圖</b>任務名稱不支援換行。</p>
<p>解法有三種：① 在想斷行的位置放 <code>&lt;br&gt;</code>（循序圖習慣寫 <code>&lt;br/&gt;</code>）強制換行；② 使用 <b>Markdown 字串</b> <code>A["\`文字\`"]</code>，裡面直接按 Enter 就是換行，還能用 <code>**粗體**</code>；③ 用設定開啟或調整自動換行（<code>wrappingWidth</code>、循序圖的 <code>wrap: true</code>）。</p>
<p>文字裡有 <code>"</code>、<code>#</code>、<code>;</code> 等會被當成語法的符號時，用 <b>實體編碼</b>：<code>#quot;</code>、<code>#35;</code>、<code>#59;</code>，或任何 Unicode 十進位碼如 <code>#9829;</code>（♥）。</p>
<div class="callout"><b>在 Notion 使用（2026/12 實測）</b>：<code>&lt;br&gt;</code>、<code>&lt;br/&gt;</code>、Markdown 字串、<code>%%{wrap}%%</code>、實體編碼都能用。Notion 的方框比較窄，約 <b>7 個中文字</b>就自動換行；循序圖開 wrap 後，長句中間斷開處會出現「-」。<b>開頭 <code>---</code> 的 config 在 Notion 無效</b>，要改寫成第一行的 <code>%%{init: {...}}%%</code>（本課範例都已用這種寫法）。</div>`,
  points: [
    ['A[第一行<br>第二行]', '強制換行：流程圖、類別圖、狀態圖、ER、心智圖、時間軸'],
    ['A -->|上<br>下| B', '連線文字也能換行'],
    ['A->>B: 第一行<br/>第二行', '循序圖訊息、Note 換行'],
    ['A["`第一行\\n第二行`"]', 'Markdown 字串：直接按 Enter 換行'],
    ['A["`**粗體** *斜體*`"]', 'Markdown 字串的格式'],
    ['%%{init: {"flowchart": {"wrappingWidth": 120}}}%%', '調整自動換行寬度（預設 200）'],
    ['%%{init: {"markdownAutoWrap": false}}%%', '關閉 Markdown 字串的自動換行'],
    ['%%{init: {"sequence": {"wrap": true}}}%%', '循序圖自動換行（預設關閉）'],
    ['%%{wrap}%%', '循序圖自動換行的簡寫，放在第一行'],
    ['#quot; #35; #59;', '" # ; 的實體編碼'],
    ['#lt; #gt; #amp;', '< > & 的實體編碼'],
    ['#9829;', '任意 Unicode 十進位碼（♥）'],
  ],
  examples: [
    { label: '<br> 強制換行', code: `flowchart LR
    A[申請帳號<br>填寫基本資料] -->|審核通過<br>寄出通知| B[啟用帳號]
    B --> C[網址沒有空格不會自動斷行：<br>https://example.com/<br>very/long/path]
    D[這段中文雖然很長很長很長很長很長很長但是 Mermaid 會自動換行] --> B` },
    { label: 'Markdown 字串', code: `%%{init: {"flowchart": {"wrappingWidth": 140}}}%%
flowchart LR
    A["\`**第一步**
直接按 Enter 換行\`"] --> B["\`*第二步*
超過 140px 的文字會依 wrappingWidth 自動換行\`"]` },
    { label: '循序圖換行', code: `%%{init: {"sequence": {"wrap": true, "width": 160}}}%%
sequenceDiagram
    actor U as 使用者
    participant S as 伺服器
    U->>S: 這是一則很長的訊息，開啟 wrap 之後會自動換行，不會把圖撐寬
    S-->>U: 也可以手動<br/>指定換行位置
    Note over U,S: 註記同樣支援<br/>換行` },
    { label: '特殊字元', code: `flowchart LR
    A["他說：#quot;你好#quot;"] --> B["編號 #35;42"]
    B --> C["A #lt; B #amp;#amp; C #gt; D"]
    C --> D["我 #9829; Mermaid"]` },
  ],
  tasks: ['把「申請帳號」節點改成三行', '把循序圖的 wrap 改成 false，觀察圖變多寬', '在 Markdown 字串裡加一行 **重點**', '用 #quot; 在節點裡顯示一對雙引號'],
},
{
  id: 'seq-basic', group: '循序圖', title: '循序圖：參與者與訊息',
  intro: `<p>循序圖（sequenceDiagram）描述「誰在什麼時候對誰說了什麼」，常用在 API 流程、系統互動。</p>
<p>用 <code>participant</code>（方框）或 <code>actor</code>（小人）宣告參與者，<code>as</code> 可以設定顯示名稱。訊息格式是 <code>發送者 箭頭 接收者: 內容</code>。</p>`,
  points: [
    ['participant A as 名稱', '宣告參與者（方框）'], ['actor U as 使用者', '宣告人物'],
    ['A->>B: 訊息', '實線箭頭（同步請求）'], ['A-->>B: 訊息', '虛線箭頭（回應）'],
    ['A->B: 訊息', '實線無箭頭'], ['A-xB: 訊息', '叉叉（失敗）'],
    ['A-)B: 訊息', '非同步'], ['A<<->>B: 訊息', '雙向箭頭'],
    ['create participant C', '動態建立參與者'],
  ],
  examples: [
    { label: '開啟網頁', code: `sequenceDiagram
    actor U as 使用者
    participant B as 瀏覽器
    participant S as 伺服器
    U->>B: 輸入網址
    B->>S: 發送 HTTP 請求
    S-->>B: 回傳 HTML
    B-->>U: 顯示網頁` },
    { label: '各種箭頭', code: `sequenceDiagram
    A->B: 實線
    A-->B: 虛線
    A->>B: 實線箭頭
    A-->>B: 虛線箭頭
    A-xB: 實線叉
    A--xB: 虛線叉
    A-)B: 非同步
    A<<->>B: 雙向` },
  ],
  tasks: ['新增參與者 participant D as 資料庫', '讓伺服器先向資料庫查詢再回應', '把最後一個回應改成 -x 表示失敗'],
},
{
  id: 'seq-adv', group: '循序圖', title: '循序圖：區塊、註記與啟動',
  intro: `<p>真實流程常有條件與重複。循序圖提供：<code>loop</code> 迴圈、<code>alt / else</code> 條件分支、<code>opt</code> 可選步驟、<code>par / and</code> 平行處理、<code>critical</code> 關鍵區段、<code>break</code> 中斷，每個區塊都以 <code>end</code> 結束。</p>
<p><code>Note right of A: 文字</code> 加註記；<code>activate A</code>／<code>deactivate A</code>（或在箭頭後加 <code>+</code>／<code>-</code>）顯示啟動中的長條；<code>autonumber</code> 自動編號；<code>rect rgb(...)</code> 加背景色。</p>`,
  points: [
    ['autonumber', '訊息自動編號'], ['Note right of A: 文字', '右側註記'],
    ['Note over A,B: 文字', '跨參與者註記'], ['A->>+B: 訊息', '同時啟動 B'],
    ['B-->>-A: 訊息', '同時結束 B'], ['loop 條件 ... end', '迴圈'],
    ['alt 條件 ... else ... end', '條件分支'], ['opt 條件 ... end', '可選'],
    ['par 動作 ... and ... end', '平行'], ['rect rgb(200,220,255) ... end', '背景區塊'],
    ['box 名稱 ... end', '參與者分組'],
  ],
  examples: [
    { label: '點餐流程', code: `sequenceDiagram
    autonumber
    actor 客人
    participant 店員
    participant 廚房
    客人->>+店員: 點一份牛肉麵
    店員->>廚房: 下單
    Note right of 廚房: 煮麵約 10 分鐘
    alt 有庫存
        廚房-->>店員: 出餐
    else 賣完了
        廚房-->>店員: 通知售完
    end
    loop 每 5 分鐘
        客人->>店員: 好了嗎？
    end
    店員-->>-客人: 送餐` },
    { label: '平行與背景', code: `sequenceDiagram
    participant App
    participant 金流
    participant 簡訊
    rect rgb(219, 234, 254)
    App->>金流: 付款
    金流-->>App: 成功
    end
    par 同時通知
        App-)簡訊: 發送簡訊
    and
        App-)App: 寫入紀錄
    end
    opt 會員
        App->>App: 加點數
    end` },
  ],
  tasks: ['在第一個例子加一個 opt 區塊：加點滷蛋', '用 Note over 客人,店員 加一個跨欄註記', '拿掉 autonumber 看看差異'],
},
{
  id: 'class', group: '其他常用', title: '類別圖 classDiagram',
  intro: `<p>類別圖用來描述物件導向程式中的類別、屬性、方法與關係。屬性與方法前的符號代表可見度：<code>+</code> public、<code>-</code> private、<code>#</code> protected、<code>~</code> package。</p>
<p>關係符號：<code>&lt;|--</code> 繼承、<code>*--</code> 組合、<code>o--</code> 聚合、<code>--&gt;</code> 關聯、<code>..&gt;</code> 依賴、<code>..|&gt;</code> 實作。可在兩端加上數量，如 <code>"1" --> "*"</code>。</p>`,
  points: [
    ['class Animal { +name }', '定義類別與成員'], ['+eat(food) void', '方法與回傳型別'],
    ['A <|-- B', '繼承'], ['A *-- B', '組合'], ['A o-- B', '聚合'],
    ['A --> B', '關聯'], ['A ..> B', '依賴'], ['A ..|> B', '實作'],
    ['A "1" --> "*" B : 擁有', '數量與標籤'], ['<<interface>> A', '標註型別'],
  ],
  examples: [
    { label: '動物', code: `classDiagram
    class Animal {
        +String name
        +int age
        +eat(food) void
        -sleep() bool
    }
    class Dog {
        +bark()
    }
    class Cat {
        +meow()
    }
    Animal <|-- Dog : 繼承
    Animal <|-- Cat
    Dog "1" --> "*" Toy : 擁有` },
    { label: '介面與關係', code: `classDiagram
    class Shape {
        <<interface>>
        +area() double
    }
    Shape <|.. Circle
    Shape <|.. Square
    Car *-- Engine : 組合
    Team o-- Player : 聚合
    Order ..> Payment : 依賴` },
  ],
  tasks: ['新增一個 Bird 類別並繼承 Animal', '幫 Dog 加上屬性 +String breed', '加一條 Car o-- Wheel 的聚合關係'],
},
{
  id: 'state', group: '其他常用', title: '狀態圖 stateDiagram',
  intro: `<p>狀態圖描述系統在不同狀態間的轉換。用 <code>stateDiagram-v2</code> 開頭，<code>[*]</code> 代表開始或結束點，<code>狀態A --> 狀態B : 事件</code> 描述轉換。</p>
<p>可以用 <code>state 名稱 { ... }</code> 建立巢狀狀態，<code>&lt;&lt;choice&gt;&gt;</code> 建立分支點，<code>--</code> 分隔平行狀態。</p>`,
  points: [
    ['stateDiagram-v2', '宣告狀態圖'], ['[*] --> A', '起始狀態'], ['A --> [*]', '結束狀態'],
    ['A --> B : 事件', '轉換與事件'], ['state 名稱 { ... }', '巢狀狀態'],
    ['state c <<choice>>', '分支點'], ['state f <<fork>>', '分叉／匯合'],
    ['note right of A : 文字', '註記'],
  ],
  examples: [
    { label: '電風扇', code: `stateDiagram-v2
    [*] --> 待機
    待機 --> 運作中 : 按下開關
    運作中 --> 待機 : 再按一次
    運作中 --> 過熱 : 溫度過高
    過熱 --> 待機 : 冷卻完成
    過熱 --> [*] : 故障
    state 運作中 {
        [*] --> 低速
        低速 --> 高速 : 加速
        高速 --> 低速 : 減速
    }` },
    { label: '訂單分支', code: `stateDiagram-v2
    [*] --> 已下單
    已下單 --> 檢查
    state 檢查 <<choice>>
    檢查 --> 已出貨 : 有庫存
    檢查 --> 缺貨 : 無庫存
    已出貨 --> [*]
    note right of 缺貨 : 通知顧客
    缺貨 --> [*]` },
  ],
  tasks: ['在電風扇加入「睡眠模式」狀態', '在運作中裡加一個「自然風」子狀態', '幫「過熱」加上 note'],
},
{
  id: 'er', group: '其他常用', title: '實體關係圖 erDiagram',
  intro: `<p>ER 圖用於資料庫設計。關係線兩端的符號代表數量（基數）：<code>||</code> 恰好一個、<code>o|</code> 零或一個、<code>}|</code> 一或多個、<code>}o</code> 零或多個。中間 <code>--</code> 是實線（識別關係）、<code>..</code> 是虛線（非識別關係）。</p>
<p>實體的欄位寫在大括號中：<code>型別 名稱 鍵 "說明"</code>，鍵可用 PK、FK、UK。</p>`,
  points: [
    ['A ||--o{ B : 標籤', '一對多（零或多）'], ['A ||--|{ B : 標籤', '一對多（至少一）'],
    ['A ||--|| B : 標籤', '一對一'], ['A }o--o{ B : 標籤', '多對多'],
    ['A ||..o{ B : 標籤', '虛線（非識別）'], ['string name PK', '欄位：型別 名稱 鍵'],
    ['int id PK "說明"', '欄位加說明'],
  ],
  examples: [
    { label: '電商訂單', code: `erDiagram
    CUSTOMER ||--o{ ORDER : 下單
    ORDER ||--|{ LINE_ITEM : 包含
    PRODUCT ||--o{ LINE_ITEM : 出現於
    CUSTOMER {
        int id PK
        string name
        string email UK
    }
    ORDER {
        int id PK
        int customer_id FK
        date created_at
    }
    PRODUCT {
        int id PK
        string title
        int price
    }` },
  ],
  tasks: ['新增 CATEGORY 實體，與 PRODUCT 一對多', '幫 LINE_ITEM 加上 int quantity 欄位', '把 CUSTOMER 與 ORDER 改成虛線關係'],
},
{
  id: 'gantt', group: '專案與數據', title: '甘特圖 gantt',
  intro: `<p>甘特圖用來排定專案時程。<code>dateFormat</code> 設定輸入日期格式、<code>axisFormat</code> 設定座標顯示格式，<code>section</code> 分組。</p>
<p>每個任務格式為 <code>任務名稱 : 狀態, ID, 開始, 長度</code>。狀態可用 <code>done</code>、<code>active</code>、<code>crit</code>（關鍵）、<code>milestone</code>（里程碑），開始可寫日期或 <code>after 其他ID</code>，長度如 <code>3d</code>、<code>1w</code>。</p>`,
  points: [
    ['dateFormat YYYY-MM-DD', '輸入日期格式'], ['axisFormat %m/%d', '座標顯示格式'],
    ['section 名稱', '分組'], ['任務 :a1, 2026-01-01, 5d', '指定開始日與天數'],
    ['任務 :after a1, 3d', '接在 a1 之後'], ['任務 :done, a2, ...', '已完成'],
    ['任務 :crit, active, ...', '關鍵且進行中'], ['里程碑 :milestone, m1, 2026-02-01, 0d', '里程碑'],
    ['excludes weekends', '排除週末'], ['todayMarker off', '關閉今日線'],
  ],
  examples: [
    { label: '網站開發', code: `gantt
    title 網站開發計畫
    dateFormat YYYY-MM-DD
    axisFormat %m/%d
    excludes weekends
    section 規劃
        需求訪談      :done,    a1, 2026-01-05, 5d
        撰寫規格      :active,  a2, after a1, 4d
    section 開發
        前端開發      :         b1, after a2, 10d
        後端開發      :crit,    b2, after a2, 12d
    section 上線
        測試          :         c1, after b2, 5d
        正式上線      :milestone, m1, after c1, 0d` },
  ],
  tasks: ['新增「設計」section 與一個任務', '把「測試」改成 crit', '移除 excludes weekends 看看日期變化'],
},
{
  id: 'charts', group: '專案與數據', title: '圓餅圖、象限圖、XY 圖',
  intro: `<p><b>圓餅圖</b>：<code>pie</code> 開頭，每行 <code>"標籤" : 數值</code>，加上 <code>showData</code> 顯示數值。</p>
<p><b>象限圖</b>：<code>quadrantChart</code> 用兩個軸把項目分成四類，點的座標介於 0 到 1。</p>
<p><b>XY 圖</b>：<code>xychart-beta</code> 可畫長條圖 <code>bar</code> 與折線 <code>line</code>，加上 <code>horizontal</code> 變成橫向。</p>`,
  points: [
    ['pie showData', '圓餅圖並顯示數值'], ['"標籤" : 42', '一塊扇形'],
    ['quadrantChart', '象限圖'], ['x-axis 低 --> 高', '軸的兩端文字'],
    ['quadrant-1 文字', '第一象限（右上）'], ['項目: [0.3, 0.6]', '點的座標'],
    ['xychart-beta', 'XY 圖'], ['x-axis [a, b, c]', '類別軸'],
    ['bar [1, 2, 3]', '長條'], ['line [1, 2, 3]', '折線'],
  ],
  examples: [
    { label: '圓餅圖', code: `pie showData
    title 一天的時間分配
    "睡覺" : 8
    "工作" : 8
    "通勤" : 2
    "休閒" : 4
    "吃飯" : 2` },
    { label: '象限圖', code: `quadrantChart
    title 待辦事項優先順序
    x-axis 不緊急 --> 緊急
    y-axis 不重要 --> 重要
    quadrant-1 立即處理
    quadrant-2 排程規劃
    quadrant-3 有空再做
    quadrant-4 委派他人
    Report: [0.8, 0.9]
    Email: [0.7, 0.3]
    Mermaid: [0.3, 0.8]
    Phone: [0.2, 0.1]` },
    { label: 'XY 圖', code: `xychart-beta
    title "每月營收"
    x-axis ["一月", "二月", "三月", "四月", "五月", "六月"]
    y-axis "萬元" 0 --> 100
    bar [35, 48, 60, 52, 75, 90]
    line [35, 48, 60, 52, 75, 90]` },
  ],
  tasks: ['在圓餅圖新增「運動」1 小時', '在象限圖新增一個點', '在 XY 圖加上第二條 line'],
},
{
  id: 'mind', group: '專案與數據', title: '心智圖與時間軸',
  intro: `<p><b>心智圖</b>（mindmap）完全靠「縮排」表示層級：縮排越多層級越深。節點形狀可用 <code>[方形]</code>、<code>(圓角)</code>、<code>((圓形))</code>、<code>))爆炸((</code>、<code>{{六角形}}</code>。</p>
<p><b>時間軸</b>（timeline）每行格式為 <code>時間點 : 事件 : 事件</code>，也可以用 <code>section</code> 分期。</p>`,
  points: [
    ['mindmap', '宣告心智圖'], ['  root((中心))', '根節點（圓形）'],
    ['    子節點', '縮排即為子層'], ['    id[方形]', '方形節點'],
    ['    ::icon(fa fa-book)', '圖示（需載入字型）'],
    ['timeline', '宣告時間軸'], ['2024 : 事件A : 事件B', '一個時間點多事件'],
    ['section 期間', '時間軸分期'],
  ],
  examples: [
    { label: '心智圖', code: `mindmap
  root((學習 Mermaid))
    流程圖
      節點
      連線
      子圖
    循序圖
      參與者
      訊息
    [其他圖表]
      甘特圖
      圓餅圖
      ))心智圖((` },
    { label: '時間軸', code: `timeline
    title 我的學習歷程
    section 基礎
        第1週 : 流程圖 : 循序圖
        第2週 : 類別圖 : 狀態圖
    section 進階
        第3週 : 甘特圖 : 圓餅圖
        第4週 : 整合應用` },
  ],
  tasks: ['在心智圖「循序圖」下加一個「區塊」節點', '把根節點改成 {{六角形}}', '在時間軸新增第5週'],
},
{
  id: 'git', group: '專案與數據', title: 'Git 圖與使用者旅程',
  intro: `<p><b>Git 圖</b>（gitGraph）視覺化分支歷史：<code>commit</code> 提交、<code>branch</code> 建分支、<code>checkout</code> 切換、<code>merge</code> 合併、<code>cherry-pick</code> 挑選提交。</p>
<p><b>使用者旅程</b>（journey）記錄使用者在每個步驟的滿意度（1 到 5 分）：<code>任務: 分數: 參與者</code>。</p>`,
  points: [
    ['gitGraph', '宣告 Git 圖'], ['commit id: "訊息"', '提交並命名'],
    ['commit tag: "v1.0"', '加標籤'], ['commit type: HIGHLIGHT', '強調提交'],
    ['branch dev', '建立分支'], ['checkout dev', '切換分支'],
    ['merge dev', '合併分支'], ['journey', '宣告使用者旅程'],
    ['任務: 5: 我, 同事', '任務、分數、參與者'],
  ],
  examples: [
    { label: 'Git 分支', code: `gitGraph
    commit id: "初始化"
    branch feature
    checkout feature
    commit id: "新增功能"
    commit
    checkout main
    commit id: "修正錯誤"
    merge feature
    commit tag: "v1.0"` },
    { label: '使用者旅程', code: `journey
    title 上班的一天
    section 出門
      起床: 2: 我
      喝咖啡: 5: 我
    section 通勤
      等公車: 1: 我, 司機
      搭捷運: 3: 我
    section 公司
      開會: 2: 我, 同事` },
  ],
  tasks: ['新增 hotfix 分支並合併回 main', '把某個 commit 改成 type: HIGHLIGHT', '在旅程加一個「下班」section'],
},
{
  id: 'more', group: '進階', title: '更多圖表類型',
  intro: `<p>Mermaid 持續新增圖表，帶 <code>-beta</code> 的語法可能還會調整：</p>
<p><b>kanban</b> 看板、<b>sankey-beta</b> 桑基圖（流量分配）、<b>block-beta</b> 方塊圖（自己控制排版）、<b>architecture-beta</b> 系統架構圖、<b>packet-beta</b> 網路封包、<b>radar-beta</b> 雷達圖、<b>treemap-beta</b> 矩形樹狀圖、<b>requirementDiagram</b> 需求圖、<b>C4Context</b> C4 架構圖。</p>`,
  points: [
    ['kanban', '看板（縮排表示欄位內卡片）'], ['sankey-beta', '每行 來源,目標,數值（標籤目前只支援英文）'],
    ['block-beta', '方塊圖，columns 設欄數'], ['architecture-beta', '服務、群組、連接'],
    ['radar-beta', '雷達圖'], ['packet-beta', '封包欄位'], ['treemap-beta', '矩形樹狀圖'],
  ],
  examples: [
    { label: '看板', code: `kanban
  todo[待辦]
    t1[學流程圖]
    t2[學循序圖]
  doing[進行中]
    t3[學甘特圖]
  done[完成]
    t4[安裝工具]` },
    { label: '桑基圖', code: `sankey-beta

Salary,Rent,15000
Salary,Food,10000
Salary,Savings,12000
Salary,Fun,5000
Savings,Deposit,8000
Savings,Stocks,4000` },
    { label: '方塊圖', code: `block-beta
  columns 3
  a["瀏覽器"] b["伺服器"] c[("資料庫")]
  space:3
  d["CDN"]:3
  a --> b
  b --> c
  a --> d` },
    { label: '架構圖', code: `architecture-beta
    group api(cloud)[API]
    service db(database)[Database] in api
    service server(server)[Server] in api
    service disk(disk)[Storage] in api
    db:L -- R:server
    disk:T -- B:db` },
    { label: '雷達圖', code: `radar-beta
    title 技能評估
    axis a["流程圖"], b["循序圖"], c["類別圖"], d["甘特圖"], e["心智圖"]
    curve me["我"]{4, 3, 2, 5, 3}
    curve goal["目標"]{5, 5, 4, 5, 4}
    max 5` },
  ],
  tasks: ['在看板「完成」欄加一張卡片', '在桑基圖新增 Fun,Travel,3000', '把方塊圖 columns 改成 2 看看'],
},
{
  id: 'config', group: '進階', title: '主題與設定',
  intro: `<p>Mermaid 內建五種主題：<code>default</code>、<code>neutral</code>、<code>dark</code>、<code>forest</code>、<code>base</code>（只有 base 可自訂色彩變數）。</p>
<p>設定寫在圖表最上方的 <b>frontmatter</b>（兩條 <code>---</code> 之間的 YAML），也可以用舊式的 <code>%%{init: {...}}%%</code> 指令。<code>look: handDrawn</code> 可產生手繪風格，<code>title</code> 可加標題。</p>
<div class="callout"><b>Notion 使用者注意（2026/12 實測）</b>：Notion 會忽略開頭 <code>---</code> 裡的 config，請改用第一行的 <code>%%{init: {"theme": "forest"}}%%</code>。設定名稱一樣，只是改寫成 JSON，例如 <code>%%{init: {"look": "handDrawn"}}%%</code>。看最後一個範例。</div>`,
  points: [
    ['---\\ntitle: 標題\\n---', 'frontmatter 加標題'], ['config:\\n  theme: forest', '切換主題'],
    ['config:\\n  look: handDrawn', '手繪風格'], ['themeVariables:\\n  primaryColor: "#..."', '自訂顏色（base 主題）'],
    ["%%{init: {'theme':'dark'}}%%", '舊式 init 指令'], ['%% 註解', '註解'],
  ],
  examples: [
    { label: 'forest 主題', code: `---
title: 主題設定範例
config:
  theme: forest
---
flowchart LR
    A[設定] --> B[主題]
    B --> C[外觀]
    %% 這是註解，不會顯示` },
    { label: '手繪風格', code: `---
config:
  look: handDrawn
  theme: neutral
---
flowchart TD
    A[草稿] --> B{滿意嗎?}
    B -->|是| C[完成]
    B -->|否| A` },
    { label: '自訂顏色', code: `---
config:
  theme: base
  themeVariables:
    primaryColor: "#fde2e4"
    primaryBorderColor: "#c1121f"
    primaryTextColor: "#10131a"
    lineColor: "#0b4f8a"
---
flowchart LR
    A[品牌色] --> B[自訂主題] --> C[一致風格]` },
    { label: 'Notion 寫法', code: `%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#fde2e4", "primaryBorderColor": "#c1121f", "lineColor": "#0b4f8a"}}}%%
flowchart LR
    A[Notion 也能用] --> B[自訂顏色]` },
    { label: 'init 指令', code: `%%{init: {'theme': 'dark'}}%%
sequenceDiagram
    Alice->>Bob: 夜間模式好看嗎？
    Bob-->>Alice: 很好看！` },
  ],
  tasks: ['把 forest 換成 dark 或 neutral', '把手繪風格套用到循序圖', '修改 primaryColor 成你喜歡的顏色'],
},
];
