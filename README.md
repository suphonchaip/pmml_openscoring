# Openscoring Dashboard

TypeScript + Express backend พร้อม UI dashboard สำหรับจัดการ PMML models บน Openscoring server

## Features

- 📊 **Dashboard UI** - จัดการ models ผ่านเว็บ interface
- 🚀 **Deploy Models** - Upload PMML files และ deploy ไปยัง Openscoring server
- 🔮 **Predictions** - Single และ Batch predictions
- 📈 **Metrics** - ดูสถิติการใช้งาน model (latency, call counts)
- 🔍 **Model Schema** - ดูโครงสร้าง fields ของแต่ละ model

## Quick Start

### 1. รัน Openscoring Server (Java)

```bash
# Download จาก GitHub Releases
wget https://github.com/openscoring/openscoring/releases/download/2.1.1/openscoring-server-executable-2.1.1.jar

# รัน server (ต้องมี Java 11+)
java -jar openscoring-server-executable-2.1.1.jar
# Server จะ start ที่ http://localhost:8080/openscoring
```

### 2. Setup Node.js App

```bash
cp .env.example .env
# แก้ OPENSCORING_URL ถ้า server อยู่ที่อื่น

npm install
npm run dev
# App จะ start ที่ http://localhost:3000
```

### 3. เปิด Dashboard

เข้าไปที่ `http://localhost:3000` เพื่อใช้งาน UI dashboard

## UI Pages

| Page | Description |
|------|-------------|
| **Models** | รายการ models ทั้งหมดที่ deploy แล้ว - สามารถดูรายละเอียด, undeploy หรือ predict ได้ |
| **Deploy** | Upload PMML file เพื่อ deploy model ใหม่ |
| **Predict** | ส่งข้อมูล 1 record ให้โมเดลทำนาย |
| **Batch** | ส่งหลาย records พร้อมกัน |
| **Metrics** | ดูสถิติ latency และ call counts |

## API Endpoints

| Method | Path                    | Description                                 |
| ------ | ----------------------- | ------------------------------------------- |
| GET    | /api/models             | List all deployed models                    |
| GET    | /api/models/:id         | Get model info + schema                     |
| PUT    | /api/models/:id         | Deploy PMML model (multipart: field `pmml`) |
| DELETE | /api/models/:id         | Undeploy model                              |
| POST   | /api/models/:id/predict | Single prediction                           |
| POST   | /api/models/:id/batch   | Batch prediction                            |
| GET    | /api/models/:id/metrics | Model metrics                               |

## Usage Examples

### Deploy Model

```bash
curl -X PUT http://localhost:3000/api/models/IrisModel \
  -F "pmml=@IrisClassifier.pmml"
```

### Single Predict

```bash
curl -X POST http://localhost:3000/api/models/IrisModel/predict \
  -H "Content-Type: application/json" \
  -d '{
    "id": "record-001",
    "arguments": {
      "Sepal_Length": 5.1,
      "Sepal_Width": 3.5,
      "Petal_Length": 1.4,
      "Petal_Width": 0.2
    }
  }'
```

### Batch Predict

```bash
curl -X POST http://localhost:3000/api/models/IrisModel/batch \
  -H "Content-Type: application/json" \
  -d '{
    "requests": [
      { "id": "r1", "arguments": { "Sepal_Length": 5.1, "Sepal_Width": 3.5, "Petal_Length": 1.4, "Petal_Width": 0.2 } },
      { "id": "r2", "arguments": { "Sepal_Length": 6.7, "Sepal_Width": 3.0, "Petal_Length": 5.2, "Petal_Width": 2.3 } }
    ]
  }'
```

## Project Structure

```
src/
  index.ts                     # Express app entry point
  routes/
    models.route.ts            # All /api/models/* routes
  services/
    openscoring.service.ts     # Openscoring REST client
  types/
    openscoring.ts             # TypeScript types
public/
  index.html                   # UI Dashboard
```

## Changelog

### v1.1.0
- ✅ แก้ไขปัญหา model ไม่แสดงหลังจาก deploy (Openscoring API ใช้ `responses` ไม่ใช่ `models`)
- ✅ เพิ่มการ redirect ไปหน้า Models หลังจาก deploy สำเร็จ

## Note: Admin Access

Openscoring ให้สิทธิ์ `admin` (deploy/undeploy) เฉพาะ request จาก localhost
ถ้า Node.js app อยู่คนละ machine ให้ config Openscoring เพิ่มเติม
