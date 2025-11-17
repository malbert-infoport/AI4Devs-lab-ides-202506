# Test API Endpoint

## Test 1: Create Candidate (JSON)

```bash
curl -X POST http://localhost:3010/api/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Pérez García",
    "email": "juan.perez@example.com",
    "phone": "+34612345678",
    "address": "Calle Principal 123, Madrid",
    "education": [
      {
        "institution": "Universidad Complutense de Madrid",
        "degree": "Ingeniería Informática",
        "fieldOfStudy": "Software",
        "startDate": "2015-09-01",
        "endDate": "2019-06-30",
        "isCurrent": false
      }
    ],
    "workExperience": [
      {
        "company": "Tech Solutions S.L.",
        "position": "Backend Developer",
        "description": "Desarrollo de APIs REST con Node.js",
        "startDate": "2019-07-01",
        "isCurrent": true
      }
    ]
  }'
```

## Test 2: Create Candidate with CV (Multipart Form Data)

You can use Postman, Thunder Client, or a similar tool to test file upload:

- Method: POST
- URL: http://localhost:3010/api/candidates
- Content-Type: multipart/form-data
- Fields:
  - firstName: Juan
  - lastName: Pérez García
  - email: juan.perez2@example.com
  - phone: +34612345678
  - address: Calle Principal 123, Madrid
  - education: [{"institution":"Universidad Complutense de Madrid","degree":"Ingeniería Informática","fieldOfStudy":"Software","startDate":"2015-09-01","endDate":"2019-06-30","isCurrent":false}]
  - workExperience: [{"company":"Tech Solutions S.L.","position":"Backend Developer","description":"Desarrollo de APIs REST con Node.js","startDate":"2019-07-01","isCurrent":true}]
  - cvFile: [Upload a PDF or DOCX file]

## Test 3: Test Validation Errors

```bash
curl -X POST http://localhost:3010/api/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan"
  }'
```

This should return a 400 error with validation details.

## Test 4: Test Duplicate Email

First create a candidate, then try to create another with the same email:

```bash
curl -X POST http://localhost:3010/api/candidates \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com"
  }'
```

Run the same command again - should return 409 Conflict.

## Access API Documentation

Open your browser and go to: http://localhost:3010/api-docs
