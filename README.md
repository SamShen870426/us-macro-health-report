# Macro & Housing Health Check MVP

Next.js + TypeScript 單體式 MVP，目標是產出一份可解釋的「美國總經與房市健康檢查報告」。

這個專案目前先不做完整 UI，也不拆獨立後端服務；資料抓取、derived metrics、scoring engine、report payload 都放在同一個 Next.js 專案內。

## 目前能做什麼

- 用 Next.js server route 產生 report payload
- 用真實公開資料跑 MVP 流程
- 產出：
  - dimension scores
  - overall score
  - alerts
  - explainability-friendly breakdown
- 提供最小可看報表頁
- 提供 sample mode 與 live mode

## 技術結構

- `app/api/report/route.ts`
  Next.js route handler，負責回傳 report API
- `app/report/page.tsx`
  最小可看的報表頁，直接重用同一條 server-side pipeline
- `lib/data`
  資料抓取層
- `lib/metrics`
  derived metrics 計算
- `lib/scoring`
  scoring engine
- `lib/report`
  report 組裝、diagnostics、error handling
- `types`
  TypeScript 型別
- `lib/config/scoring-rules.json`
  目前使用的 scoring 規則

## 資料來源方向

MVP 目前採用 `FRED-first` 策略，優先透過 FRED 取得能從 FRED 拿到的系列。

這代表現在 live pipeline 主要是從 FRED 抓資料，但資料內容仍涵蓋你指定的來源脈絡：

- FRED
- BEA
- FHFA
- BLS

專案也已經先預留以下 env 變數寫法，方便之後擴充 direct provider integration：

- `FRED_API_KEY`
- `BEA_API_KEY`
- `FHFA_API_KEY`
- `BLS_API_KEY`

## 啟動前準備

### 1. 安裝依賴

```bash
npm install
```

### 2. 設定環境變數

建議用 `.env.local` 或 `.env`。

你可以參考 `.env.example`，至少先放：

```env
FRED_API_KEY=your_fred_api_key_here
BEA_API_KEY=your_bea_api_key_here
FHFA_API_KEY=your_fhfa_api_key_here
BLS_API_KEY=your_bls_api_key_here
```

說明：

- 目前 live pipeline 最主要用到的是 `FRED_API_KEY`
- 其他 3 個 key 目前是為後續 direct integration 預留
- 如果沒有 `FRED_API_KEY`，目前 FRED provider 仍有 CSV fallback，但建議保留 key 方便穩定測試
- 不要把真實 API key commit 到公開 repo

## 如何啟動

### 開發模式

```bash
npm run dev
```

預設會開在：

- `http://localhost:3000`

### Production build 驗證

```bash
npm run build
npm run start
```

## 啟動後你可以看哪些地方

### 1. API: live report

打開：

- `http://localhost:3000/api/report`

用途：

- 用真實公開資料跑完整流程
- 回傳 JSON

你會看到：

- `ok: true`
- `payload`
- `payload.inputs`
- `payload.report`
- `payload.summary`
- `payload.diagnostics`

### 2. API: sample report

打開：

- `http://localhost:3000/api/report?mode=sample`

用途：

- 不走 live fetch
- 用固定 sample input 驗證 scoring engine 與 API schema

### 3. Page: live report preview

打開：

- `http://localhost:3000/report`

用途：

- 看最小可視化頁面
- 驗證 page 是否直接重用同一條 server-side pipeline

### 4. Page: sample report preview

打開：

- `http://localhost:3000/report?mode=sample`

用途：

- 用 sample data 看頁面渲染是否正常

## 我建議你怎麼驗證目前成果

### 驗證 1: TypeScript 是否通過

```bash
npm run typecheck
```

預期：

- 不應該出現 TypeScript error

### 驗證 2: Next build 是否通過

```bash
npm run build
```

預期：

- build 成功
- route 應該至少包含：
  - `/api/report`
  - `/report`

### 驗證 3: API sample mode

打開：

- `http://localhost:3000/api/report?mode=sample`

預期：

- 回傳 JSON
- 最外層有 `ok: true`
- `payload.data_mode` 應為 `sample`
- `payload.report.dimension_scores` 應有 5 個維度
- `payload.report.overall` 應存在

### 驗證 4: API live mode

打開：

- `http://localhost:3000/api/report`

預期：

- 回傳 JSON
- `payload.data_mode` 應為 `live`
- `payload.raw_series_metadata` 應有系列最後更新日期
- `payload.diagnostics.freshness` 應存在

### 驗證 5: invalid mode error handling

打開：

- `http://localhost:3000/api/report?mode=bad`

預期：

- 回傳 structured error JSON
- 最外層應為：

```json
{
  "ok": false,
  "error": {
    "code": "invalid_mode"
  }
}
```

### 驗證 6: 頁面是否可正常渲染

打開：

- `http://localhost:3000/report`
- `http://localhost:3000/report?mode=sample`

預期：

- 頁面能正常載入
- 可以看到 overall score、dimension cards、alerts、diagnostics、rule breakdown

## API 回傳重點欄位

目前 `/api/report` 成功時大致會長這樣：

```json
{
  "ok": true,
  "payload": {
    "schema_version": "2026-04-19",
    "generated_at": "...",
    "request": {
      "mode": "live"
    },
    "report_name": "Macro & Housing Health Check Scoring Rules",
    "data_mode": "live",
    "as_of": {},
    "inputs": {},
    "report": {
      "dimension_scores": {},
      "overall": {},
      "alerts": []
    },
    "summary": {},
    "derivation_notes": [],
    "raw_series_metadata": {},
    "data_sources": {},
    "diagnostics": {
      "stages_completed": [],
      "freshness": {},
      "warnings": []
    }
  }
}
```

## 現在這版已完成的最小流程

已完成：

1. raw data fetch
2. derived metrics calculation
3. scoring engine execution
4. JSON report output
5. minimal report preview page

## 已知目前仍是 MVP 的地方

這些目前還沒做，屬於預期中的缺口：

- 沒有資料庫
- 沒有登入 / auth
- 沒有排程
- 沒有通知
- 沒有 historical snapshots persistence
- 目前 direct BEA / FHFA / BLS fetch 還沒有正式接進 live pipeline
- 目前仍以 FRED-first 為主

## 給 ChatGPT 驗證進度用

如果你要請 ChatGPT 幫你 review 目前進度，可以直接看這份：

- [CHATGPT_VALIDATION.md](/c:/Users/user/Desktop/demo-1/CHATGPT_VALIDATION.md:1)

裡面已經整理好：

- 專案目標
- 目前架構
- 關鍵檔案
- 驗證問題
- 建議 prompt

## 常用指令整理

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run start
```

## 如果你要快速確認「現在到底有沒有跑起來」

最短路徑是：

1. `npm run dev`
2. 開 `http://localhost:3000/api/report?mode=sample`
3. 開 `http://localhost:3000/report?mode=sample`
4. 再開 `http://localhost:3000/api/report`

如果這三個都正常，你就可以確定目前這版的：

- Next.js 單體結構
- route handler
- derived metrics
- scoring engine
- minimal report page

都已經接起來了。
