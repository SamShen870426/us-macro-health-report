---
title: Demo2

---

# v1 指標清單
1) 通膨健康 Inflation
A. Core CPI

資料源：FRED（原始來源 BLS）
為什麼選它：

比 headline CPI 更能看出底層通膨壓力
去掉食品與能源後，波動比較沒那麼大
很適合拿來做健康分數的主指標

在產品裡怎麼用

看 YoY 是否仍偏高
看最近 3 個月趨勢是降溫還是黏住
可做成「通膨黏著度」判斷
B. PCE Price Index

資料源：FRED / BEA
為什麼選它：

PCE 是 BEA 的官方消費支出價格指標
在總經分析裡很重要，因為它能補 CPI 的視角
放進報告會讓你的產品更有「宏觀框架感」

在產品裡怎麼用

和 Core CPI 並列
如果兩者都高，通膨健康分數下降
如果 CPI 偏高但 PCE 較溫和，可在 AI 摘要裡解釋差異
2) 勞動市場健康 Labor
A. Unemployment Rate

資料源：FRED（原始來源 BLS）
為什麼選它：

最經典的勞動市場總覽指標
使用者一看就懂
也很適合做趨勢比較與分數設計

在產品裡怎麼用

看當前值
看是否高於近 6 或 12 個月區間
可當 labor score 的主骨幹
B. Initial Claims

資料源：FRED
為什麼選它：

比月頻資料更快反映勞動市場變化
很適合當「早期壓力訊號」

在產品裡怎麼用

看 4 週平均是否上升
若與失業率同步惡化，勞動市場分數明顯下調
C. Average Hourly Earnings

資料源：FRED
為什麼選它：

補上「勞動市場是否仍緊俏 / 薪資壓力是否持續」的面向
也能和通膨一起看 real income 壓力

在產品裡怎麼用

看薪資年增率
若薪資高但失業率也升，AI 摘要可以寫成「薪資仍有韌性，但就業開始轉弱」
D. Labor Force Participation Rate

資料源：FRED
為什麼選它：

補足失業率的盲點
有時失業率低不一定代表真正健康，因為可能有人退出勞動市場

在產品裡怎麼用

作為 labor 健康的校正項
勞參率下滑時，避免把低失業率解讀得太樂觀
E. Sahm Rule Recession Indicator

資料源：FRED
為什麼選它：

這是非常適合做「警示燈號」的指標
不一定要用來主導總分，但很適合當 recession warning

在產品裡怎麼用

若觸發或接近觸發，直接生成黃色或紅色警示
很適合放在「Key Alerts」
3) 成長 / 需求健康 Growth / Demand
A. Consumer Spending / Real PCE

資料源：BEA
為什麼選它：

美國經濟很大一部分靠消費
做健康報告時，用 consumer spending 很合理，也容易解釋

在產品裡怎麼用

看最近消費是否放緩
與勞動市場一起看，判斷需求是否失速
B. Housing Starts

資料源：FRED
為什麼選它：

雖然也算房市指標，但本質上也反映景氣與需求
很適合放在 growth/housing 的交界

在產品裡怎麼用

看住宅開工是否明顯轉弱
可作為需求與利率壓力的連動結果
C. Building Permits

資料源：FRED
為什麼選它：

比 housing starts 更前瞻一點
很適合拿來當領先訊號

在產品裡怎麼用

若 permits 持續下降，可在報告中標記「未來住宅活動可能轉弱」
4) 金融條件健康 Financial Conditions
A. Effective Federal Funds Rate

資料源：FRED
為什麼選它：

這是政策利率核心指標
放進報告能很自然地回答「現在金融條件是寬鬆還是偏緊」

在產品裡怎麼用

和通膨一起看
高利率環境下，金融條件分數偏低
B. St. Louis Fed Financial Stress Index

資料源：FRED
為什麼選它：

這是非常適合 MVP 的「綜合金融壓力指標」
你不用自己一開始就拼很多利差、信用風險、波動指標

在產品裡怎麼用

可直接當 financial health 的核心分數來源之一
如果壓力升高，報告中直接列為 key risk
5) 房市健康 Housing
A. FHFA House Price Index

資料源：FHFA
為什麼選它：

官方房價指數
很適合做房市健康報告的核心價格面

在產品裡怎麼用

看房價年增率是否過熱或轉弱
搭配房貸利率與住宅開工一起看
B. 30-Year Fixed Mortgage Rate

資料源：FRED
為什麼選它：

房市最直觀的金融條件變數
使用者很好理解
也很容易做成 dashboard 卡片

在產品裡怎麼用

若房貸利率偏高，房市健康分數下降
和 housing starts / permits 一起看更有說服力
C. Housing Starts

資料源：FRED
為什麼選它：

房市活動量的重要 proxy
可以重複用在 growth 與 housing 模組
D. Building Permits

資料源：FRED
為什麼選它：

比 starts 更偏前瞻
很適合做「房市是否要轉弱」的提前訊號
我建議的 v1 最終版：只放這 12 個左右

如果你想控制 scope，我會建議最終選這 12 個：

通膨
Core CPI
PCE Price Index
勞動
Unemployment Rate
Initial Claims
Average Hourly Earnings
Labor Force Participation Rate
Sahm Rule
成長 / 需求
Consumer Spending
Housing Starts
Building Permits
金融條件
Federal Funds Rate
STLFSI4
房市
FHFA HPI
30Y Mortgage Rate

# A. Inflation Score 詳細加減分表

使用指標：

Core CPI（FRED/BLS）
PCE Price Index（FRED/BEA）
Base score
起始分數：70
Rule I-1：Core CPI 年增率水準

看 core_cpi_yoy

= 4.0% → -20

3.0% ~ 3.9% → -12
2.3% ~ 2.9% → -5
1.8% ~ 2.2% → +8
< 1.8% → -5

為什麼這樣算
Core CPI 是排除食品與能源後的 CPI，FRED 的 series notes 直接說明它被廣泛使用，因為食品與能源價格波動較大。
所以這裡讓 Core CPI 當主要「底層通膨壓力」判斷。
但我沒有設計成越低越高分，因為過低通膨也不一定是健康。

Rule I-2：Core CPI 3 個月趨勢

看最近 3 個月年增率方向或 3m moving average

連續下降 → +8
大致持平 → 0
連續上升 → -8

為什麼這樣算
單看水準不夠，還要看方向。
一個 3.1% 且持續降溫，和一個 3.1% 但重新上升，意義不同。

Rule I-3：PCE 年增率水準

看 pce_yoy

= 3.5% → -12

2.7% ~ 3.4% → -6
1.8% ~ 2.6% → +6
< 1.8% → -4

為什麼這樣算
PCE 來自 BEA 的 Personal Income and Outlays 體系，是另一個核心價格面資料。
它不需要和 Core CPI 完全同權重，所以扣分幅度較小，當作交叉確認。

Rule I-4：Core CPI 與 PCE 是否同向
兩者都高且都沒降溫 → -8
兩者都在降溫 → +6
一高一低 / 訊號分歧 → 0

為什麼這樣算
當兩個主要價格指標同時指向壓力，報告更該保守。
如果兩者同步改善，AI 摘要也比較容易寫得明確。

Inflation 疊加規則
若 Core CPI >= 4.0% 且最近 3 個月未降溫 → 額外 -5

為什麼這樣算
這是在抓「sticky inflation」而不是單純高通膨。

B. Labor Score 詳細加減分表

使用指標：

Unemployment Rate
Initial Claims
Average Hourly Earnings
Labor Force Participation Rate
Sahm Rule Recession Indicator
失業率代表失業人口占勞動力比重；初領失業救濟金是失業後首次申請保險給付；勞參率是勞動力占 16 歲以上非機構人口比重；Sahm Rule 是以失業率變化製作的衰退警訊。
Base score
起始分數：75
Rule L-1：失業率相對 12 個月平均

看 unrate_now - unrate_12m_avg

= +0.4pp → -20

+0.2 ~ +0.39pp → -10
-0.1 ~ +0.19pp → 0
< -0.1pp → +5

為什麼這樣算
失業率是 labor 模組最直觀的主骨架。
相對 12 個月平均比單看絕對值更穩，因為不同景氣區間的「正常失業率」感受不同。

Rule L-2：Initial Claims 4 週均線方向

看 claims_4w_avg vs claims_12w_avg

高於 12 週均線 10% 以上 → -15
高於 5% ~ 10% → -8
在 ±5% 內 → 0
低於 12 週均線 5% 以上 → +5

為什麼這樣算
Initial Claims 是週頻，而且是失業後首次申請，非常適合當「早期壓力」訊號。
用 4 週均線對 12 週均線，能稍微去噪。

Rule L-3：勞參率方向

看 lfpr_now - lfpr_6m_avg

= +0.2pp → +5

-0.19 ~ +0.19pp → 0
<= -0.2pp → -5

為什麼這樣算
勞參率可以補失業率盲點。勞參率下滑時，低失業率未必代表真的健康。

Rule L-4：平均時薪年增率

看 wage_yoy

= 4.5% 且失業率未惡化 → +5

3.0% ~ 4.4% → +2
2.0% ~ 2.9% → 0
< 2.0% → -5

為什麼這樣算
這條不是在看「通膨風險」，而是在 labor 模組裡看薪資韌性。
但我沒有給很高權重，因為薪資過高有時也可能對 inflation 不利。

Rule L-5：Sahm Rule 警示

看 sahm_value

= 0.50 → -25

0.35 ~ 0.49 → -10
< 0.35 → 0

為什麼這樣算
Sahm Rule 就是為了抓接近衰退的勞動市場惡化，所以適合做大扣分或警示項。

Labor 疊加規則
若失業率惡化 + claims 惡化 同時成立 → 額外 -8
若失業率穩定 + claims 改善 同時成立 → 額外 +4

為什麼這樣算
這是在抓「硬轉弱」或「同步穩健」的組合訊號。

C. Growth Score 詳細加減分表

使用指標：

Consumer Spending / Real PCE
Housing Starts
Building Permits
BEA 的 consumer spending 頁面是 PCE 主題資料頁；住宅開工與建築許可來自 Census/HUD 月度新屋建設發布。
Base score
起始分數：70
Rule G-1：Consumer Spending / Real PCE 趨勢

看 real_pce_3m_avg vs prior_3m_avg

成長 > 1.0% → +10
成長 0 ~ 1.0% → +4
衰退 0 ~ -1.0% → -8
衰退 < -1.0% → -15

為什麼這樣算
美國需求面看消費很合理。這條讓 Growth 模組有明確的「內需引擎」指標。

Rule G-2：Housing Starts 年比 / 趨勢

看 houst_3m_avg vs prior_3m_avg

+5% → +5

-5% ~ +5% → 0
-5% ~ -10% → -6
< -10% → -10

為什麼這樣算
住宅開工不只屬於房市，也常是需求與景氣的敏感指標。

Rule G-3：Building Permits 年比 / 趨勢

看 permit_3m_avg vs prior_3m_avg

+5% → +5

-5% ~ +5% → 0
-5% ~ -10% → -6
< -10% → -10

為什麼這樣算
Permits 比 starts 更前面一點，適合當領先項。

Growth 疊加規則
若 Real PCE 轉弱且 starts/permits 同步轉弱 → 額外 -8
若 Real PCE 穩健且 starts/permits 至少一個改善 → 額外 +4

為什麼這樣算
你要抓的是「需求普遍走弱」，不是只因一個指標波動就大幅改分。

D. Financial Conditions Score 詳細加減分表

使用指標：

Effective Federal Funds Rate
STLFSI4
STLFSI4 是 St. Louis Fed 的金融壓力綜合指數，由 18 個週資料組成；0 代表大致正常，低於 0 是低於平均壓力，高於 0 是高於平均壓力。
Base score
起始分數：70
Rule F-1：Fed Funds Rate 水準

看 fedfunds_now

= 5.0% → -12

4.0% ~ 4.9% → -8
2.5% ~ 3.9% → 0
< 2.5% → +4

為什麼這樣算
這裡不是在判斷「政策對錯」，只是把利率當成資金環境鬆緊的直觀 proxy。

Rule F-2：STLFSI4 水準

看 stlfsi4_now

+0.5 → -20

0.0 ~ +0.5 → -10
-0.5 ~ -0.01 → +4
< -0.5 → +8

為什麼這樣算
FRED notes 很清楚：0 大致是正常市場壓力，高於 0 表示高於平均壓力，低於 0 表示低於平均壓力。
所以它很適合直接變成分數。

Rule F-3：STLFSI4 近期變化

看 stlfsi4_4w_change

明顯上升（>= +0.3） → -8
小幅上升（+0.1 ~ +0.29） → -4
持平 → 0
明顯下降（<= -0.1） → +4

為什麼這樣算
金融壓力「升高速度」本身就重要，不能只看水準。

Financial 疊加規則
若高利率區間 + STLFSI4 > 0 同時成立 → 額外 -8
若利率中性/較低 + STLFSI4 < 0 同時成立 → 額外 +4

為什麼這樣算
這是在抓「高利率加高壓力」這種更不舒服的金融環境。

E. Housing Score 詳細加減分表

使用指標：

FHFA House Price Index
30Y Mortgage Rate
Housing Starts
Building Permits
FHFA HPI 是官方房價指數；30 年固定房貸利率可由 FRED 取得；開工和建築許可是 Census/HUD 月度資料。
Base score
起始分數：70
Rule H-1：Mortgage Rate 水準

看 mortgage30_now

= 7.0% → -15

6.0% ~ 6.9% → -10
4.5% ~ 5.9% → -4
< 4.5% → +5

為什麼這樣算
房市對融資成本非常敏感，這條應該是 Housing 模組最大權重之一。

Rule H-2：FHFA HPI 年增率

看 fhfa_hpi_yoy

7% → -8

3% ~ 7% → +4
0% ~ 2.9% → +2
< 0% → -8

為什麼這樣算
我刻意不設計成「房價越高越健康」。
過熱和轉跌都可能不是理想狀態；中度穩定上升比較健康。

Rule H-3：Housing Starts 趨勢

看 houst_3m_avg vs prior_3m_avg

+5% → +6

-5% ~ +5% → 0
-5% ~ -10% → -6
< -10% → -10
Rule H-4：Building Permits 趨勢

看 permit_3m_avg vs prior_3m_avg

+5% → +6

-5% ~ +5% → 0
-5% ~ -10% → -6
< -10% → -10

為什麼這樣算
房貸利率給的是條件面，房價給的是價格面，starts/permits 給的是活動面。
三者放一起，Housing 才像完整模組。

Housing 疊加規則
若 mortgage rate >= 6.5% 且 starts、permits 同步轉弱 → 額外 -10
若 mortgage rate 回落且 starts、permits 至少一個回升 → 額外 +5

為什麼這樣算
這是在抓「融資壓力已經反映到實體活動」。

F. Overall Score 規則

加權方式先用：

Inflation 20%
Labor 25%
Growth 20%
Financial 20%
Housing 15%
Overall warning adjustment

下面事件額外修正總分：

Sahm Rule >= 0.50 → Overall -8
STLFSI4 > 0.5 → Overall -6
Inflation < 50 且 Labor < 55 → Overall -4
Financial < 45 且 Housing < 45 → Overall -4

# Key Alerts 規則

首頁最多顯示 3 個 alert。

1. Inflation remains sticky

觸發條件：

Core CPI >= 3.0%
且 Core CPI 3 個月未降溫
2. Labor market softening

觸發條件：

失業率高於 12 個月平均 0.2pp 以上
或 claims 4 週均線高於 12 週均線 10% 以上
3. Recession warning elevated

觸發條件：

Sahm Rule >= 0.35
4. Financial stress is building

觸發條件：

STLFSI4 > 0
或 STLFSI4 4 週變化 >= 0.3
5. Housing activity is weakening

觸發條件：

mortgage rate >= 6.5%
且 starts / permits 至少一個 < -5%


# scoring-rules.json

```json
{
  "version": "v1.1",
  "name": "Macro & Housing Health Check Scoring Rules",
  "scoring_scale": {
    "min": 0,
    "max": 100,
    "bands": [
      { "label": "healthy", "min": 80, "max": 100, "color": "green" },
      { "label": "neutral", "min": 60, "max": 79, "color": "yellow_green" },
      { "label": "weak", "min": 40, "max": 59, "color": "yellow" },
      { "label": "fragile", "min": 0, "max": 39, "color": "red" }
    ],
    "trend_rules": {
      "improving": { "delta_gte": 5 },
      "stable": { "delta_gte": -4, "delta_lte": 4 },
      "deteriorating": { "delta_lte": -5 }
    }
  },
  "overall_score": {
    "weights": {
      "inflation": 0.2,
      "labor": 0.25,
      "growth": 0.2,
      "financial_conditions": 0.2,
      "housing": 0.15
    },
    "warning_adjustments": [
      {
        "id": "overall_sahm_triggered",
        "condition": "labor.sahm_rule.value >= 0.50",
        "score_delta": -8,
        "reason": "Recession warning elevated"
      },
      {
        "id": "overall_financial_stress_high",
        "condition": "financial_conditions.stlfsi4.current > 0.5",
        "score_delta": -6,
        "reason": "Financial stress significantly above normal"
      },
      {
        "id": "overall_stagflation_like",
        "condition": "dimension_scores.inflation < 50 && dimension_scores.labor < 55",
        "score_delta": -4,
        "reason": "Sticky inflation with labor softening"
      },
      {
        "id": "overall_financial_housing_joint_weakness",
        "condition": "dimension_scores.financial_conditions < 45 && dimension_scores.housing < 45",
        "score_delta": -4,
        "reason": "Tight financial conditions are spilling into housing"
      }
    ]
  },
  "dimensions": [
    {
      "id": "inflation",
      "label": "Inflation",
      "base_score": 70,
      "goal": "Measure whether core inflation pressure is elevated, easing, or re-accelerating",
      "indicators": [
        {
          "id": "core_cpi_yoy",
          "label": "Core CPI YoY",
          "source": "FRED/BLS",
          "role": "primary"
        },
        {
          "id": "core_cpi_trend_3m",
          "label": "Core CPI 3M Trend",
          "source": "derived",
          "role": "primary"
        },
        {
          "id": "core_pce_yoy",
          "label": "Core PCE YoY",
          "source": "FRED/BEA",
          "role": "primary"
        },
        {
          "id": "core_cpi_core_pce_alignment",
          "label": "Core CPI / Core PCE Alignment",
          "source": "derived",
          "role": "secondary"
        }
      ],
      "rules": [
        {
          "id": "inflation_core_cpi_level",
          "indicator_id": "core_cpi_yoy",
          "type": "range",
          "ranges": [
            { "gte": 4.0, "score_delta": -20, "reason": "Core inflation is materially elevated" },
            { "gte": 3.0, "lt": 4.0, "score_delta": -12, "reason": "Core inflation remains meaningfully above target-like range" },
            { "gte": 2.3, "lt": 3.0, "score_delta": -5, "reason": "Core inflation is somewhat elevated" },
            { "gte": 1.8, "lt": 2.3, "score_delta": 8, "reason": "Core inflation is close to a healthier range" },
            { "lt": 1.8, "score_delta": -5, "reason": "Core inflation may be too soft" }
          ]
        },
        {
          "id": "inflation_core_cpi_trend",
          "indicator_id": "core_cpi_trend_3m",
          "type": "enum",
          "cases": [
            { "value": "falling", "score_delta": 8, "reason": "Core inflation is easing" },
            { "value": "flat", "score_delta": 0, "reason": "Core inflation trend is stable" },
            { "value": "rising", "score_delta": -8, "reason": "Core inflation is re-accelerating" }
          ]
        },
        {
          "id": "inflation_core_pce_level",
          "indicator_id": "core_pce_yoy",
          "type": "range",
          "ranges": [
            { "gte": 3.5, "score_delta": -12, "reason": "Core PCE is materially elevated" },
            { "gte": 2.7, "lt": 3.5, "score_delta": -6, "reason": "Core PCE is still elevated" },
            { "gte": 1.8, "lt": 2.7, "score_delta": 6, "reason": "Core PCE is in a healthier range" },
            { "lt": 1.8, "score_delta": -4, "reason": "Core PCE may be too soft" }
          ]
        },
        {
          "id": "inflation_core_alignment",
          "indicator_id": "core_cpi_core_pce_alignment",
          "type": "enum",
          "cases": [
            { "value": "both_hot", "score_delta": -8, "reason": "Both core inflation gauges indicate persistent pressure" },
            { "value": "both_cooling", "score_delta": 6, "reason": "Both core inflation gauges are easing" },
            { "value": "mixed", "score_delta": 0, "reason": "Core inflation gauges are mixed" }
          ]
        }
      ],
      "overlays": [
        {
          "id": "inflation_sticky_core",
          "condition": "core_cpi_yoy >= 4.0 && core_cpi_trend_3m == 'flat_or_rising'",
          "score_delta": -5,
          "reason": "High core inflation remains sticky"
        }
      ]
    },
    {
      "id": "labor",
      "label": "Labor Market",
      "base_score": 75,
      "goal": "Measure whether the labor market is stable, softening, or approaching recession-warning conditions",
      "indicators": [
        {
          "id": "unemployment_gap_vs_12m_avg",
          "label": "Unemployment Rate vs 12M Average",
          "source": "derived from FRED/BLS",
          "role": "primary"
        },
        {
          "id": "claims_4w_vs_12w",
          "label": "Initial Claims 4W Avg vs 12W Avg",
          "source": "derived from FRED",
          "role": "primary"
        },
        {
          "id": "lfpr_gap_vs_6m_avg",
          "label": "Labor Force Participation Rate vs 6M Average",
          "source": "derived from FRED/BLS",
          "role": "secondary"
        },
        {
          "id": "wage_yoy",
          "label": "Average Hourly Earnings YoY",
          "source": "FRED/BLS",
          "role": "secondary"
        },
        {
          "id": "sahm_rule",
          "label": "Sahm Rule Recession Indicator",
          "source": "FRED",
          "role": "primary_warning"
        }
      ],
      "rules": [
        {
          "id": "labor_unemployment_gap",
          "indicator_id": "unemployment_gap_vs_12m_avg",
          "type": "range",
          "ranges": [
            { "gte": 0.4, "score_delta": -20, "reason": "Unemployment has risen meaningfully above its recent baseline" },
            { "gte": 0.2, "lt": 0.4, "score_delta": -10, "reason": "Unemployment is drifting above its recent baseline" },
            { "gte": -0.1, "lt": 0.2, "score_delta": 0, "reason": "Unemployment is near its recent baseline" },
            { "lt": -0.1, "score_delta": 5, "reason": "Unemployment remains better than recent average" }
          ]
        },
        {
          "id": "labor_claims_trend",
          "indicator_id": "claims_4w_vs_12w",
          "type": "range",
          "ranges": [
            { "gte": 10, "score_delta": -15, "reason": "Layoff pressure is rising meaningfully" },
            { "gte": 5, "lt": 10, "score_delta": -8, "reason": "Layoff pressure is rising modestly" },
            { "gte": -5, "lt": 5, "score_delta": 0, "reason": "Claims are broadly stable" },
            { "lt": -5, "score_delta": 5, "reason": "Claims are improving" }
          ],
          "unit": "percent"
        },
        {
          "id": "labor_lfpr_gap",
          "indicator_id": "lfpr_gap_vs_6m_avg",
          "type": "range",
          "ranges": [
            { "gte": 0.2, "score_delta": 5, "reason": "Participation is improving" },
            { "gt": -0.2, "lt": 0.2, "score_delta": 0, "reason": "Participation is stable" },
            { "lte": -0.2, "score_delta": -5, "reason": "Participation is weakening" }
          ]
        },
        {
          "id": "labor_wage_growth",
          "indicator_id": "wage_yoy",
          "type": "range",
          "ranges": [
            { "gte": 4.5, "score_delta": 5, "reason": "Wage growth suggests labor resilience" },
            { "gte": 3.0, "lt": 4.5, "score_delta": 2, "reason": "Wage growth is healthy but moderate" },
            { "gte": 2.0, "lt": 3.0, "score_delta": 0, "reason": "Wage growth is neutral" },
            { "lt": 2.0, "score_delta": -5, "reason": "Weak wage growth may indicate softening labor demand" }
          ]
        },
        {
          "id": "labor_sahm_rule",
          "indicator_id": "sahm_rule",
          "type": "range",
          "ranges": [
            { "gte": 0.5, "score_delta": -25, "reason": "Recession warning threshold is triggered" },
            { "gte": 0.35, "lt": 0.5, "score_delta": -10, "reason": "Recession warning risk is rising" },
            { "lt": 0.35, "score_delta": 0, "reason": "No strong recession warning from Sahm Rule" }
          ]
        }
      ],
      "overlays": [
        {
          "id": "labor_joint_softening",
          "condition": "unemployment_gap_vs_12m_avg >= 0.2 && claims_4w_vs_12w >= 5",
          "score_delta": -8,
          "reason": "Unemployment and layoffs are softening together"
        },
        {
          "id": "labor_joint_resilience",
          "condition": "unemployment_gap_vs_12m_avg < 0.2 && claims_4w_vs_12w < 0",
          "score_delta": 4,
          "reason": "Labor market remains broadly resilient"
        }
      ]
    },
    {
      "id": "growth",
      "label": "Growth / Demand",
      "base_score": 70,
      "goal": "Measure whether demand is stable, slowing, or weakening across consumer activity and housing-sensitive growth proxies",
      "indicators": [
        {
          "id": "real_pce_3m_change",
          "label": "Real PCE 3M Avg vs Prior 3M Avg",
          "source": "derived from BEA/FRED",
          "role": "primary"
        },
        {
          "id": "housing_starts_3m_change",
          "label": "Housing Starts 3M Avg vs Prior 3M Avg",
          "source": "derived from FRED/Census",
          "role": "secondary"
        },
        {
          "id": "building_permits_3m_change",
          "label": "Building Permits 3M Avg vs Prior 3M Avg",
          "source": "derived from FRED/Census",
          "role": "secondary"
        }
      ],
      "rules": [
        {
          "id": "growth_real_pce_change",
          "indicator_id": "real_pce_3m_change",
          "type": "range",
          "ranges": [
            { "gt": 1.0, "score_delta": 12, "reason": "Consumer demand is strengthening" },
            { "gte": 0.0, "lte": 1.0, "score_delta": 5, "reason": "Consumer demand remains positive" },
            { "gt": -1.0, "lt": 0.0, "score_delta": -10, "reason": "Consumer demand is slowing" },
            { "lte": -1.0, "score_delta": -18, "reason": "Consumer demand is weakening meaningfully" }
          ],
          "unit": "percent"
        },
        {
          "id": "growth_housing_starts_change",
          "indicator_id": "housing_starts_3m_change",
          "type": "range",
          "ranges": [
            { "gt": 5.0, "score_delta": 3, "reason": "Housing-sensitive activity is improving" },
            { "gte": -5.0, "lte": 5.0, "score_delta": 0, "reason": "Housing starts are stable" },
            { "gt": -10.0, "lt": -5.0, "score_delta": -3, "reason": "Housing-sensitive activity is softening" },
            { "lte": -10.0, "score_delta": -5, "reason": "Housing-sensitive activity is weakening meaningfully" }
          ],
          "unit": "percent"
        },
        {
          "id": "growth_building_permits_change",
          "indicator_id": "building_permits_3m_change",
          "type": "range",
          "ranges": [
            { "gt": 5.0, "score_delta": 3, "reason": "Forward-looking housing activity is improving" },
            { "gte": -5.0, "lte": 5.0, "score_delta": 0, "reason": "Permits are stable" },
            { "gt": -10.0, "lt": -5.0, "score_delta": -3, "reason": "Permits suggest mild weakening ahead" },
            { "lte": -10.0, "score_delta": -5, "reason": "Permits suggest broader slowing ahead" }
          ],
          "unit": "percent"
        }
      ],
      "overlays": [
        {
          "id": "growth_broad_softening",
          "condition": "real_pce_3m_change < 0 && housing_starts_3m_change < -5 && building_permits_3m_change < -5",
          "score_delta": -6,
          "reason": "Demand and housing-sensitive growth proxies are weakening together"
        },
        {
          "id": "growth_broad_resilience",
          "condition": "real_pce_3m_change > 0 && (housing_starts_3m_change > 0 || building_permits_3m_change > 0)",
          "score_delta": 3,
          "reason": "Consumer demand remains resilient with some support from housing-sensitive activity"
        }
      ]
    },
    {
      "id": "financial_conditions",
      "label": "Financial Conditions",
      "base_score": 70,
      "goal": "Measure whether market stress and funding conditions are loose, normal, or tightening",
      "indicators": [
        {
          "id": "fedfunds_rate",
          "label": "Effective Federal Funds Rate",
          "source": "FRED",
          "role": "secondary"
        },
        {
          "id": "stlfsi4_current",
          "label": "STLFSI4 Current Level",
          "source": "FRED",
          "role": "primary"
        },
        {
          "id": "stlfsi4_4w_change",
          "label": "STLFSI4 4W Change",
          "source": "derived from FRED",
          "role": "primary"
        }
      ],
      "rules": [
        {
          "id": "financial_fedfunds_level",
          "indicator_id": "fedfunds_rate",
          "type": "range",
          "ranges": [
            { "gte": 5.0, "score_delta": -8, "reason": "Policy rate implies restrictive funding conditions" },
            { "gte": 4.0, "lt": 5.0, "score_delta": -5, "reason": "Policy rate remains somewhat restrictive" },
            { "gte": 2.5, "lt": 4.0, "score_delta": 0, "reason": "Policy rate is broadly neutral for this framework" },
            { "lt": 2.5, "score_delta": 3, "reason": "Policy rate is less restrictive" }
          ]
        },
        {
          "id": "financial_stlfsi4_level",
          "indicator_id": "stlfsi4_current",
          "type": "range",
          "ranges": [
            { "gt": 0.5, "score_delta": -22, "reason": "Financial stress is clearly above normal" },
            { "gte": 0.0, "lte": 0.5, "score_delta": -12, "reason": "Financial stress is above normal" },
            { "gte": -0.5, "lt": 0.0, "score_delta": 5, "reason": "Financial stress is below normal" },
            { "lt": -0.5, "score_delta": 9, "reason": "Financial stress is comfortably below normal" }
          ]
        },
        {
          "id": "financial_stlfsi4_change",
          "indicator_id": "stlfsi4_4w_change",
          "type": "range",
          "ranges": [
            { "gte": 0.3, "score_delta": -8, "reason": "Financial stress is rising quickly" },
            { "gte": 0.1, "lt": 0.3, "score_delta": -4, "reason": "Financial stress is drifting higher" },
            { "gt": -0.1, "lt": 0.1, "score_delta": 0, "reason": "Financial stress trend is stable" },
            { "lte": -0.1, "score_delta": 4, "reason": "Financial stress is easing" }
          ]
        }
      ],
      "overlays": [
        {
          "id": "financial_tight_and_stressed",
          "condition": "fedfunds_rate >= 5.0 && stlfsi4_current > 0.0",
          "score_delta": -8,
          "reason": "Restrictive policy and elevated market stress are occurring together"
        },
        {
          "id": "financial_loose_and_calm",
          "condition": "fedfunds_rate < 4.0 && stlfsi4_current < 0.0",
          "score_delta": 4,
          "reason": "Policy and market stress backdrop is relatively supportive"
        }
      ]
    },
    {
      "id": "housing",
      "label": "Housing",
      "base_score": 70,
      "goal": "Measure whether housing affordability and activity are stable, pressured, or weakening",
      "indicators": [
        {
          "id": "mortgage30_rate",
          "label": "30Y Fixed Mortgage Rate",
          "source": "FRED/Freddie Mac",
          "role": "primary"
        },
        {
          "id": "housing_starts_3m_change",
          "label": "Housing Starts 3M Avg vs Prior 3M Avg",
          "source": "derived from FRED/Census",
          "role": "primary"
        },
        {
          "id": "building_permits_3m_change",
          "label": "Building Permits 3M Avg vs Prior 3M Avg",
          "source": "derived from FRED/Census",
          "role": "primary"
        },
        {
          "id": "fhfa_hpi_yoy",
          "label": "FHFA HPI YoY",
          "source": "FHFA",
          "role": "secondary"
        }
      ],
      "rules": [
        {
          "id": "housing_mortgage_rate",
          "indicator_id": "mortgage30_rate",
          "type": "range",
          "ranges": [
            { "gte": 7.0, "score_delta": -18, "reason": "Mortgage financing conditions are very restrictive" },
            { "gte": 6.0, "lt": 7.0, "score_delta": -12, "reason": "Mortgage financing conditions are restrictive" },
            { "gte": 4.5, "lt": 6.0, "score_delta": -5, "reason": "Mortgage financing conditions are somewhat restrictive" },
            { "lt": 4.5, "score_delta": 6, "reason": "Mortgage financing conditions are relatively supportive" }
          ]
        },
        {
          "id": "housing_starts_change",
          "indicator_id": "housing_starts_3m_change",
          "type": "range",
          "ranges": [
            { "gt": 5.0, "score_delta": 7, "reason": "Housing activity is improving" },
            { "gte": -5.0, "lte": 5.0, "score_delta": 0, "reason": "Housing starts are stable" },
            { "gt": -10.0, "lt": -5.0, "score_delta": -7, "reason": "Housing starts are softening" },
            { "lte": -10.0, "score_delta": -11, "reason": "Housing starts are weakening meaningfully" }
          ],
          "unit": "percent"
        },
        {
          "id": "housing_permits_change",
          "indicator_id": "building_permits_3m_change",
          "type": "range",
          "ranges": [
            { "gt": 5.0, "score_delta": 7, "reason": "Forward-looking housing activity is improving" },
            { "gte": -5.0, "lte": 5.0, "score_delta": 0, "reason": "Permits are stable" },
            { "gt": -10.0, "lt": -5.0, "score_delta": -7, "reason": "Permits suggest softening activity ahead" },
            { "lte": -10.0, "score_delta": -11, "reason": "Permits suggest meaningful weakening ahead" }
          ],
          "unit": "percent"
        },
        {
          "id": "housing_fhfa_hpi_yoy",
          "indicator_id": "fhfa_hpi_yoy",
          "type": "range",
          "ranges": [
            { "gt": 7.0, "score_delta": -6, "reason": "House price growth may be overheating" },
            { "gte": 3.0, "lte": 7.0, "score_delta": 4, "reason": "House price growth is stable" },
            { "gte": 0.0, "lt": 3.0, "score_delta": 2, "reason": "House price growth is soft but stable" },
            { "lt": 0.0, "score_delta": -6, "reason": "House price growth has turned negative" }
          ]
        }
      ],
      "overlays": [
        {
          "id": "housing_rate_activity_pressure",
          "condition": "mortgage30_rate >= 6.5 && housing_starts_3m_change < -5 && building_permits_3m_change < -5",
          "score_delta": -10,
          "reason": "High financing costs are spilling into housing activity"
        },
        {
          "id": "housing_rate_activity_relief",
          "condition": "mortgage30_rate < 6.0 && (housing_starts_3m_change > 0 || building_permits_3m_change > 0)",
          "score_delta": 5,
          "reason": "Financing conditions and activity are improving together"
        }
      ]
    }
  ],
  "alerts": [
    {
      "id": "inflation_sticky",
      "label": "Inflation remains sticky",
      "priority": 1,
      "condition": "inflation.core_cpi_yoy >= 3.0 && inflation.core_cpi_trend_3m != 'falling'"
    },
    {
      "id": "labor_softening",
      "label": "Labor market softening",
      "priority": 2,
      "condition": "labor.unemployment_gap_vs_12m_avg >= 0.2 || labor.claims_4w_vs_12w >= 10"
    },
    {
      "id": "recession_warning",
      "label": "Recession warning elevated",
      "priority": 1,
      "condition": "labor.sahm_rule >= 0.35"
    },
    {
      "id": "financial_stress_building",
      "label": "Financial stress is building",
      "priority": 1,
      "condition": "financial_conditions.stlfsi4_current > 0.0 || financial_conditions.stlfsi4_4w_change >= 0.3"
    },
    {
      "id": "housing_activity_weakening",
      "label": "Housing activity is weakening",
      "priority": 2,
      "condition": "housing.mortgage30_rate >= 6.5 && (housing.housing_starts_3m_change < -5 || housing.building_permits_3m_change < -5)"
    }
  ],
  "implementation_notes": {
    "score_clamp": { "min": 0, "max": 100 },
    "max_alerts_on_homepage": 3,
    "recommended_output_fields_per_dimension": [
      "base_score",
      "triggered_rules",
      "overlay_adjustments",
      "final_score",
      "band",
      "trend_vs_previous"
    ],
    "mvp_guidance": [
      "Use rule-based scoring first before any ML calibration",
      "Prefer 3M / 6M / 12M comparisons over overly precise absolute thresholds",
      "Keep explainability first-class in the UI"
    ]
  }
}
```

# types.ts
## TypeScript types / interfaces
```typescript
export type ScoreBand = "healthy" | "neutral" | "weak" | "fragile";
export type TrendLabel = "improving" | "stable" | "deteriorating";

export type RuleType = "range" | "enum";

export interface ScoreBandConfig {
  label: ScoreBand;
  min: number;
  max: number;
  color: string;
}

export interface TrendRulesConfig {
  improving: { delta_gte: number };
  stable: { delta_gte: number; delta_lte: number };
  deteriorating: { delta_lte: number };
}

export interface ScoringScaleConfig {
  min: number;
  max: number;
  bands: ScoreBandConfig[];
  trend_rules: TrendRulesConfig;
}

export interface OverallWarningAdjustment {
  id: string;
  condition: string;
  score_delta: number;
  reason: string;
}

export interface OverallScoreConfig {
  weights: Record<string, number>;
  warning_adjustments: OverallWarningAdjustment[];
}

export interface IndicatorDefinition {
  id: string;
  label: string;
  source: string;
  role: "primary" | "secondary" | "primary_warning";
}

export interface RangeCase {
  gte?: number;
  gt?: number;
  lte?: number;
  lt?: number;
  score_delta: number;
  reason: string;
  unit?: string;
}

export interface EnumCase {
  value: string;
  score_delta: number;
  reason: string;
}

export interface RangeRule {
  id: string;
  indicator_id: string;
  type: "range";
  ranges: RangeCase[];
  unit?: string;
}

export interface EnumRule {
  id: string;
  indicator_id: string;
  type: "enum";
  cases: EnumCase[];
}

export type DimensionRule = RangeRule | EnumRule;

export interface OverlayRule {
  id: string;
  condition: string;
  score_delta: number;
  reason: string;
}

export interface DimensionConfig {
  id: string;
  label: string;
  base_score: number;
  goal: string;
  indicators: IndicatorDefinition[];
  rules: DimensionRule[];
  overlays: OverlayRule[];
}

export interface AlertRule {
  id: string;
  label: string;
  priority: 1 | 2 | 3;
  condition: string;
}

export interface ImplementationNotes {
  score_clamp: { min: number; max: number };
  max_alerts_on_homepage: number;
  recommended_output_fields_per_dimension: string[];
  mvp_guidance: string[];
}

export interface MacroHealthScoringConfig {
  version: string;
  name: string;
  scoring_scale: ScoringScaleConfig;
  overall_score: OverallScoreConfig;
  dimensions: DimensionConfig[];
  alerts: AlertRule[];
  implementation_notes: ImplementationNotes;
}
```

## runtime input types
```typescript
export interface InflationInput {
  core_cpi_yoy: number;
  core_cpi_trend_3m: "falling" | "flat" | "rising";
  core_pce_yoy: number;
  core_cpi_core_pce_alignment: "both_hot" | "both_cooling" | "mixed";
}

export interface LaborInput {
  unemployment_gap_vs_12m_avg: number;
  claims_4w_vs_12w: number; // percent
  lfpr_gap_vs_6m_avg: number;
  wage_yoy: number;
  sahm_rule: number;
}

export interface GrowthInput {
  real_pce_3m_change: number; // percent
  housing_starts_3m_change: number; // percent
  building_permits_3m_change: number; // percent
}

export interface FinancialConditionsInput {
  fedfunds_rate: number;
  stlfsi4_current: number;
  stlfsi4_4w_change: number;
}

export interface HousingInput {
  mortgage30_rate: number;
  housing_starts_3m_change: number;
  building_permits_3m_change: number;
  fhfa_hpi_yoy: number;
}

export interface MacroHealthInput {
  inflation: InflationInput;
  labor: LaborInput;
  growth: GrowthInput;
  financial_conditions: FinancialConditionsInput;
  housing: HousingInput;
}
```

## output types
```typescript
export interface TriggeredRuleResult {
  id: string;
  indicator_id?: string;
  label?: string;
  score_delta: number;
  reason: string;
  matched_value?: string | number;
  kind: "rule" | "overlay" | "overall_adjustment";
}

export interface DimensionScoreResult {
  id: string;
  label: string;
  base_score: number;
  triggered_rules: TriggeredRuleResult[];
  overlay_adjustments: TriggeredRuleResult[];
  raw_score: number;
  final_score: number;
  band: ScoreBand;
  trend_vs_previous: TrendLabel;
}

export interface AlertResult {
  id: string;
  label: string;
  priority: number;
}

export interface MacroHealthOutput {
  version: string;
  dimension_scores: Record<string, DimensionScoreResult>;
  overall: {
    weighted_score_before_adjustments: number;
    overall_adjustments: TriggeredRuleResult[];
    final_score: number;
    band: ScoreBand;
    trend_vs_previous: TrendLabel;
  };
  alerts: AlertResult[];
}
```

## sample input payload

這是一份你可以直接拿去測試的假資料。
```json
{
  "inflation": {
    "core_cpi_yoy": 3.6,
    "core_cpi_trend_3m": "flat",
    "core_pce_yoy": 2.9,
    "core_cpi_core_pce_alignment": "both_hot"
  },
  "labor": {
    "unemployment_gap_vs_12m_avg": 0.25,
    "claims_4w_vs_12w": 8.5,
    "lfpr_gap_vs_6m_avg": -0.1,
    "wage_yoy": 3.9,
    "sahm_rule": 0.38
  },
  "growth": {
    "real_pce_3m_change": -0.4,
    "housing_starts_3m_change": -7.2,
    "building_permits_3m_change": -6.1
  },
  "financial_conditions": {
    "fedfunds_rate": 4.75,
    "stlfsi4_current": 0.24,
    "stlfsi4_4w_change": 0.18
  },
  "housing": {
    "mortgage30_rate": 6.82,
    "housing_starts_3m_change": -7.2,
    "building_permits_3m_change": -6.1,
    "fhfa_hpi_yoy": 4.8
  }
}
```

# 建議你實作時遵守這 4 件事

第一，不要先做通用 rule expression parser

你現在最容易浪費時間的地方，就是想把 condition 字串都變成可執行語言。
MVP 先用手寫 evaluator 就好。

第二，derived metrics 要獨立一層

像這些：

unemployment_gap_vs_12m_avg
claims_4w_vs_12w
real_pce_3m_change

都應該在 scoring 前先算好。
也就是 architecture 最好分成：

raw data fetch
derived metrics
scoring
summary generation
第三，previousScores 可以先假資料

因為 trend_vs_previous 一開始不一定有歷史資料。
你先允許：

沒有 previous → 一律 stable
之後再補真實歷史。
第四，先把 output 做漂亮，比再改規則更重要

你現在最能打動面試官的，不是規則多精密，
而是你能不能把 output 顯示成：

分數
燈號
rule breakdown
alerts
summary
