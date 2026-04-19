# UI Input Contract / View Model Spec

這份文件是給設計與前端呈現用的資料契約說明。

目的只有兩個：
- 說清楚目前 backend `/api/report` 已經穩定提供哪些欄位
- 提供一個鬆耦合的 UI view model 建議，讓設計與前端能自由編排，不被 backend 原始 schema 綁死

這不是畫面規格，也不是 UI mandate。
真正的 UI/UX 設計可以交給 Claude Design 重新詮釋。

## Canonical Source

目前前端的唯一 canonical source 是：

- `GET /api/report`
- `GET /api/report?mode=sample`

回傳格式：

```json
{
  "ok": true,
  "payload": {
    "...": "..."
  }
}
```

型別來源：

- [types/report.ts](/C:/Users/user/Desktop/demo-1/types/report.ts:1)
- [app/api/report/route.ts](/C:/Users/user/Desktop/demo-1/app/api/report/route.ts:1)

## Product Intent

這份 report 不是投資建議，也不是 market timing engine。
UI 應該把它呈現為：

- 一份 macro + housing health check
- 一份 explainable scorecard
- 一份可讀的風險與資料可信度摘要

不建議把它設計成：

- 買賣訊號面板
- 預測模型
- 單一總分決定論

## Design Constraint

請優先保留這三種訊息層次：

1. `overall interpretation`
2. `dimension-level unevenness / weak spots`
3. `freshness / confidence caveats`

也就是說，UI 可以漂亮重組，但不要把它變成只剩一個 `73.05 / neutral` 的單值展示。

## Recommended UI Data Layers

前端可以把 backend payload 拆成 5 層 view model：

1. `report_meta`
2. `hero_summary`
3. `dimension_cards`
4. `alerts_and_flags`
5. `diagnostics_and_sources`

這只是建議分層，不是必須長這樣。

## Suggested View Model

下面是一個前端 adapter 可以輸出的建議 view model。名稱可自行調整。

```ts
type UiReportViewModel = {
  reportMeta: {
    reportName: string;
    generatedAt: string;
    mode: "live" | "sample";
    schemaVersion: string;
    overallAsOfRange: {
      earliest: string | null;
      latest: string | null;
      spanDays: number | null;
      status: "aligned" | "mixed" | "divergent" | "not_applicable";
    };
  };
  heroSummary: {
    overallScore: number;
    overallBand: "healthy" | "neutral" | "weak" | "fragile";
    headline: string;
    readerTakeaway: string;
    reportConfidence: "high" | "medium" | "low";
    confidenceNote: string;
    overallInterpretationMode: "balanced" | "uneven" | "weakest_link_dominant" | "low_confidence_neutral";
    weakestDimensionNote?: string;
  };
  dimensionCards: Array<{
    id: string;
    label: string;
    goal: string;
    score: number;
    band: "healthy" | "neutral" | "weak" | "fragile";
    trend: string;
    asOfDate: string | null;
    freshnessStatus?: "fresh" | "lagging" | "stale";
    confidenceNote?: string;
    dataQualityNote?: string;
    keySeries?: Array<{
      seriesId: string;
      label: string;
      frequency: string;
      source: string;
      observationDate: string;
      sourceLastUpdated: string | null;
      releaseStatus: "fresh" | "expected_lag" | "delayed" | "stale";
      reason: string;
    }>;
    ruleBreakdown: Array<{
      id: string;
      kind: "rule" | "overlay";
      scoreDelta: number;
      reason: string;
      matchedValue?: string | number;
    }>;
  }>;
  alertsAndFlags: {
    topAlerts: string[];
    alerts: Array<{
      id: string;
      label: string;
      category?: "scoring" | "dimension" | "freshness";
      priority: number;
      dimensionId?: string;
      message?: string;
    }>;
    overallRiskFlags: Array<{
      id: string;
      label: string;
      message: string;
      severity: "info" | "warning" | "error";
    }>;
  };
  diagnosticsAndSources: {
    overallFreshness: "fresh" | "lagging" | "stale";
    temporalAlignmentStatus: "aligned" | "mixed" | "divergent" | "not_applicable";
    warnings: Array<{
      code: string;
      severity: "info" | "warning" | "error";
      title: string;
      message: string;
    }>;
    derivationNotes: string[];
    sourceNotes: string[];
  };
};
```

## Canonical Payload Mapping

### 1. Report Meta

直接取自：

- `payload.report_name`
- `payload.generated_at`
- `payload.data_mode`
- `payload.schema_version`
- `payload.diagnostics.temporal_alignment`

這層適合做：

- 報告標題區的小字資訊
- live / sample badge
- generated time
- 資料時間跨度提示

### 2. Hero Summary

直接取自：

- `payload.report.overall.final_score`
- `payload.report.overall.band`
- `payload.summary.headline`
- `payload.summary.reader_takeaway`
- `payload.report_confidence`
- `payload.confidence_note`
- `payload.overall_interpretation_mode`
- `payload.report.overall.weakest_dimension_note`

這層是目前產品詮釋最重要的一層。
UI 不一定要全文照抄，但意思不要被稀釋掉。

特別是：

- `summary.headline`
- `summary.reader_takeaway`
- `overall_interpretation_mode`

這三個欄位已經是 backend 幫 UI 做過一輪產品語意整理的結果。

### 3. Dimension Cards

資料來源：

- `payload.report.dimension_scores`

每個 dimension 至少包含：

- `id`
- `label`
- `goal`
- `final_score`
- `band`
- `trend_vs_previous`
- `as_of_date`
- `freshness_status`
- `confidence_note`
- `data_quality_note`
- `triggered_rules`
- `overlay_adjustments`
- `key_series`

建議前端把 `triggered_rules + overlay_adjustments` 合併成同一個 breakdown list，因為對使用者來說它們都是「這個分數為什麼變動」。

### 4. Alerts And Flags

資料來源：

- `payload.summary.top_alerts`
- `payload.report.alerts`
- `payload.report.overall.overall_risk_flags`

建議語意：

- `summary.top_alerts`
  用在首頁或 hero 下方的精簡版提醒
- `report.alerts`
  用在完整 alerts list
- `overall_risk_flags`
  用在 aggregate score 的補充詮釋

這三組資料是互補，不是互斥。

### 5. Diagnostics And Sources

資料來源：

- `payload.diagnostics.freshness`
- `payload.diagnostics.temporal_alignment`
- `payload.diagnostics.warnings`
- `payload.derivation_notes`
- `payload.data_sources.notes`
- `payload.raw_series_metadata`

這層通常比較適合：

- expandable section
- tooltip / drawer / audit panel
- 詳細資料頁

不需要全部塞進主畫面。

## Minimum UI Contract

如果前端只做最小版畫面，我建議至少要顯示這些欄位：

- `payload.summary.headline`
- `payload.summary.reader_takeaway`
- `payload.report.overall.final_score`
- `payload.report.overall.band`
- `payload.report_confidence`
- `payload.overall_interpretation_mode`
- 五個 `dimension_scores[*].final_score`
- 五個 `dimension_scores[*].band`
- 五個 `dimension_scores[*].freshness_status`
- `payload.summary.top_alerts`

這樣就足以做出一版不失真的 MVP 視覺稿。

## Nice-To-Have UI Contract

如果設計想做得更完整，可以再吃這些：

- `dimension.goal`
- `dimension.confidence_note`
- `dimension.data_quality_note`
- `dimension.key_series`
- `dimension.triggered_rules`
- `dimension.overlay_adjustments`
- `payload.report.overall.overall_risk_flags`
- `payload.diagnostics.temporal_alignment`
- `payload.diagnostics.warnings`

## Fields With Strong Product Semantics

下面這些欄位不建議前端自行改寫語意，只建議改呈現方式：

- `payload.summary.headline`
- `payload.summary.reader_takeaway`
- `payload.report_confidence`
- `payload.confidence_note`
- `payload.overall_interpretation_mode`
- `payload.report.overall.weakest_dimension_note`
- `payload.summary.top_alerts`

原因是這些欄位已經不是 raw data，而是 backend 整理過的產品判讀。

## Fields That Are Safe To Recompose

下面這些欄位前端可以自由重組：

- `payload.report.dimension_scores`
- `payload.report.alerts`
- `payload.diagnostics`
- `payload.raw_series_metadata`
- `payload.derivation_notes`
- `payload.data_sources`

例如：

- 把 `rule` 和 `overlay` 合併成一條 explainability timeline
- 把 `freshness_status` 與 `report_confidence` 做成 badge 系統
- 把 `key_series` 做成 tooltip / modal / audit drawer

## Dimension Card Guidance

每個 dimension card 最好至少保留四種資訊：

1. `score`
2. `band`
3. `one-line interpretation`
4. `freshness / confidence caveat`

對應 backend 欄位可用：

- `final_score`
- `band`
- `goal` 或第一條 `triggered_rules.reason`
- `confidence_note` / `data_quality_note`

如果畫面空間有限，優先保留：

- `label`
- `final_score`
- `band`
- `freshness_status`

## Alert Presentation Guidance

`report.alerts` 目前有三種 category：

- `scoring`
- `dimension`
- `freshness`

建議前端不要只按時間或字母排序，應優先保留 backend 已給的 `priority`，再視需要分組。

另外：

- `summary.top_alerts` 已經是更偏產品層的排序結果
- 若首頁空間有限，優先用 `summary.top_alerts`
- 若做詳細頁，再展示完整 `report.alerts`

## Freshness And Confidence Guidance

這是目前產品可信度的重要部分，但 UI 不需要把它渲染得像系統告警台。

建議區分三種層級：

- `report_confidence`
  整份報告的可信度總結
- `dimension.freshness_status`
  單一面向是否 lagging / stale
- `key_series[].release_status`
  最細的 series release timing 細節

也就是：

- 首頁用 `report_confidence`
- 卡片層用 `freshness_status`
- 細節層才看 `release_status`

## Known Caveats For Design

設計和前端在呈現時，請先知道這幾件事：

1. `overall score` 不是唯一主角
   因為目前產品有 weakest-link interpretation，不能把總分做成唯一結論。

2. `neutral` 不代表均勻健康
   backend 已明確加入 `overall_interpretation_mode` 與 `reader_takeaway`，就是為了避免這種誤讀。

3. freshness 是重要限制，但不是主標題唯一內容
   `summary.top_alerts` 已調整為先講核心經濟弱點，再講 freshness。

4. `sample` 和 `live` 都可能被前端使用
   設計稿若要用靜態假資料，可以直接接 `mode=sample`。

## Implementation Note For Frontend

推薦做一個很薄的 adapter，例如：

```ts
function mapReportPayloadToUiModel(payload: MacroHealthReportPayload): UiReportViewModel
```

原因：

- backend schema 可以保持分析導向
- frontend view model 可以保持呈現導向
- 未來如果 `summary` 或 `diagnostics` 微調，UI 比較不會被耦死

## Example Minimal Mapping

```ts
const heroSummary = {
  overallScore: payload.report.overall.final_score,
  overallBand: payload.report.overall.band,
  headline: payload.summary.headline,
  readerTakeaway: payload.summary.reader_takeaway,
  reportConfidence: payload.report_confidence,
  confidenceNote: payload.confidence_note,
  overallInterpretationMode: payload.overall_interpretation_mode,
  weakestDimensionNote: payload.report.overall.weakest_dimension_note
};
```

```ts
const dimensionCards = Object.values(payload.report.dimension_scores).map((dimension) => ({
  id: dimension.id,
  label: dimension.label,
  goal: dimension.goal,
  score: dimension.final_score,
  band: dimension.band,
  trend: dimension.trend_vs_previous,
  asOfDate: dimension.as_of_date ?? null,
  freshnessStatus: dimension.freshness_status,
  confidenceNote: dimension.confidence_note,
  dataQualityNote: dimension.data_quality_note,
  keySeries: dimension.key_series ?? [],
  ruleBreakdown: [...dimension.triggered_rules, ...dimension.overlay_adjustments].map((item) => ({
    id: item.id,
    kind: item.kind === "overlay" ? "overlay" : "rule",
    scoreDelta: item.score_delta,
    reason: item.reason,
    matchedValue: item.matched_value
  }))
}));
```

## Current Recommendation

對 Claude Design / frontend 來說，這版資料輸出已經足夠開始做：

- landing-level hero interpretation
- overall + dimension score layout
- alerts panel
- explainability drawer / detail section
- freshness / confidence badges

如果下一步是進 UI/UX，建議直接以 `/api/report` 為唯一資料入口，然後由前端自行做 adapter，不需要再要求 backend 為了畫面先重構 schema。
