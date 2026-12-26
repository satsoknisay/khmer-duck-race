# 🦆 ប្រណាំងទា - ល្បែងសិក្សាក្នុងថ្នាក់រៀន (Node.js + JSON)

ល្បែងសិក្សាស្រដៀងនឹង `online-stopwatch.com/duck-race/` បង្កើតដោយ **Node.js (built-in modules គ្មាន dependency បន្ថែម)** និងរក្សាទុកទិន្នន័យទាំងអស់ជាឯកសារ **JSON**។

## រចនាសម្ព័ន្ធគម្រោង

```text
duck-race-khmer/
├── package.json
├── server.js          # ម៉ាស៊ីនមេ Node.js + REST JSON API
├── data/
│   ├── settings.json  # ការកំណត់ការប្រណាំង (រយៈពេល, រចនាបថទា, សំឡេង...)
│   ├── players.json   # បញ្ជីឈ្មោះសិស្ស
│   ├── questions.json # សំណួរសិក្សា និងគំរូសំណួរ (គណិត, ចំណេះដឹងទូទៅ, អង់គ្លេស)
│   ├── scores.json    # តារាងពិន្ទុសិស្ស
│   └── history.json   # ប្រវត្តិអ្នកឈ្នះ
└── public/
    ├── index.html
    ├── styles.css
    └── app.js
```

## របៀបដំណើរការ

1. ដំឡើង **Node.js** (កំណែ 18 ឡើងទៅ) ពី `https://nodejs.org/`
2. បើក Terminal ក្នុងថតគម្រោងនេះ ហើយដំណើរការ៖
   ```bash
   npm start
   ```
   (ឬ `node server.js`)
3. បើកកម្មវិធីរុករកទៅកាន់៖
   ```text
   http://127.0.0.1:3000
   ```

## JSON API Endpoints

| Method | Path | តួនាទី |
| --- | --- | --- |
| `GET` | `/api/state` | ទាញយកការកំណត់ ឈ្មោះសិស្ស សំណួរ ពិន្ទុ និងប្រវត្តិទាំងអស់ |
| `PUT` | `/api/settings` | រក្សាទុកទៅ `data/settings.json` |
| `PUT` | `/api/players` | រក្សាទុកទៅ `data/players.json` |
| `PUT` | `/api/questions` | រក្សាទុកទៅ `data/questions.json` |
| `POST` | `/api/race-result` | បន្ថែមអ្នកឈ្នះទៅ `data/history.json` |
| `POST` | `/api/score` | បន្ថែមពិន្ទុសិស្សទៅ `data/scores.json` |
| `DELETE` | `/api/history` | សម្អាត `data/history.json` និង `data/scores.json` |

> កំណត់ចំណាំ៖ លោកអ្នកអាចកែឈ្មោះសិស្ស ឬសំណួរដោយផ្ទាល់នៅក្នុងឯកសារ `data/players.json` និង `data/questions.json` បានផងដែរ!
