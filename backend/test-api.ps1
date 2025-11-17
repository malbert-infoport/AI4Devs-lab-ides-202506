# Test the API endpoint
Write-Host "Testing POST /api/candidates endpoint..." -ForegroundColor Green

# Test 1: Simple candidate without education or work experience
Write-Host "`nTest 1: Creating a simple candidate..." -ForegroundColor Yellow
$candidate1 = @{
    firstName = "María"
    lastName = "García López"
    email = "maria.garcia@example.com"
    phone = "+34622334455"
    address = "Avenida de la Constitución 45, Barcelona"
} | ConvertTo-Json

try {
    $response1 = Invoke-RestMethod -Uri "http://localhost:3010/api/candidates" -Method Post -Body $candidate1 -ContentType "application/json"
    Write-Host "✓ Candidate created successfully!" -ForegroundColor Green
    Write-Host "ID: $($response1.id)" -ForegroundColor Cyan
    Write-Host "Email: $($response1.email)" -ForegroundColor Cyan
    Write-Host "Full Name: $($response1.firstName) $($response1.lastName)" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Complete candidate with education and work experience
Write-Host "`nTest 2: Creating a candidate with education and work experience..." -ForegroundColor Yellow
$candidate2 = @{
    firstName = "Juan"
    lastName = "Pérez García"
    email = "juan.perez@example.com"
    phone = "+34612345678"
    address = "Calle Principal 123, Madrid"
    education = @(
        @{
            institution = "Universidad Complutense de Madrid"
            degree = "Ingeniería Informática"
            fieldOfStudy = "Software"
            startDate = "2015-09-01"
            endDate = "2019-06-30"
            isCurrent = $false
        }
    )
    workExperience = @(
        @{
            company = "Tech Solutions S.L."
            position = "Backend Developer"
            description = "Desarrollo de APIs REST con Node.js"
            startDate = "2019-07-01"
            isCurrent = $true
        }
    )
} | ConvertTo-Json -Depth 10

try {
    $response2 = Invoke-RestMethod -Uri "http://localhost:3010/api/candidates" -Method Post -Body $candidate2 -ContentType "application/json"
    Write-Host "✓ Candidate created successfully!" -ForegroundColor Green
    Write-Host "ID: $($response2.id)" -ForegroundColor Cyan
    Write-Host "Email: $($response2.email)" -ForegroundColor Cyan
    Write-Host "Education entries: $($response2.education.Count)" -ForegroundColor Cyan
    Write-Host "Work experience entries: $($response2.workExperience.Count)" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Validation error (missing required fields)
Write-Host "`nTest 3: Testing validation (missing required fields)..." -ForegroundColor Yellow
$candidate3 = @{
    firstName = "Test"
} | ConvertTo-Json

try {
    $response3 = Invoke-RestMethod -Uri "http://localhost:3010/api/candidates" -Method Post -Body $candidate3 -ContentType "application/json"
    Write-Host "✗ Should have failed validation!" -ForegroundColor Red
} catch {
    Write-Host "✓ Validation error caught as expected!" -ForegroundColor Green
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "Error: $($errorResponse.message)" -ForegroundColor Cyan
}

# Test 4: Duplicate email
Write-Host "`nTest 4: Testing duplicate email constraint..." -ForegroundColor Yellow
$candidate4 = @{
    firstName = "María"
    lastName = "García López"
    email = "maria.garcia@example.com"  # Same as Test 1
} | ConvertTo-Json

try {
    $response4 = Invoke-RestMethod -Uri "http://localhost:3010/api/candidates" -Method Post -Body $candidate4 -ContentType "application/json"
    Write-Host "✗ Should have failed with duplicate email!" -ForegroundColor Red
} catch {
    Write-Host "✓ Duplicate email error caught as expected!" -ForegroundColor Green
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    Write-Host "Error: $($errorResponse.message)" -ForegroundColor Cyan
}

Write-Host "`n" -NoNewline
Write-Host "All tests completed!" -ForegroundColor Green
Write-Host "API Documentation: http://localhost:3010/api-docs" -ForegroundColor Cyan
