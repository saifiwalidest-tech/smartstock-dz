param(
    [string]$HostAddress = "127.0.0.1",
    [int]$Port = 8765,
    [string]$LlmBackend = "chat-completions",
    [string]$ModelName = "Qwen/Qwen2.5-7B-Instruct:together",
    [string]$BaseUrl = "https://router.huggingface.co/v1",
    [string]$ApiKey = $env:HF_TOKEN,
    [switch]$RunLocalClient
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$env:PYTHONPATH = $RepoRoot

Write-Host "=== SmartStock DZ + ArabAgriTrade Voice Bridge (huggingface/speech-to-speech) ===" -ForegroundColor Cyan
Write-Host "Realtime WebSocket URL: ws://$HostAddress`:$Port/v1/realtime"
Write-Host "SmartStock API URL:     $($env:SMARTSTOCK_API_URL ?? 'http://127.0.0.1:3000')"

if (-not (Get-Command speech-to-speech -ErrorAction SilentlyContinue)) {
    Write-Warning "The 'speech-to-speech' CLI is not installed in the current PATH."
    Write-Host "Recommended setup (WSL2 Ubuntu or Python 3.11-3.13 venv):" -ForegroundColor Yellow
    Write-Host "  python -m venv .venv"
    Write-Host "  .venv\Scripts\Activate.ps1"
    Write-Host "  pip install speech-to-speech"
    exit 1
}

if ($RunLocalClient) {
    $argsList = @(
        "local",
        "--stt", "faster-whisper",
        "--tts", "omnivoice",
        "--llm_backend", $LlmBackend,
        "--model_name", $ModelName,
        "--responses_api_base_url", $BaseUrl,
        "--enable_lang_prompt",
        "--detect_llm_output_language",
        "--tool-module", "ai.speech_to_speech_tools"
    )
    if ($ApiKey) { $argsList += @("--responses_api_api_key", $ApiKey) }
    & speech-to-speech @argsList
} else {
    $argsList = @(
        "serve",
        "--host", $HostAddress,
        "--port", "$Port",
        "--stt", "faster-whisper",
        "--tts", "omnivoice",
        "--llm_backend", $LlmBackend,
        "--model_name", $ModelName,
        "--responses_api_base_url", $BaseUrl,
        "--enable_lang_prompt",
        "--detect_llm_output_language"
    )
    if ($ApiKey) { $argsList += @("--responses_api_api_key", $ApiKey) }
    & speech-to-speech @argsList
}
