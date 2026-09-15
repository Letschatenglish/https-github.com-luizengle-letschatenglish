#!/bin/zsh

set -euo pipefail

project_root=${0:A:h:h}
local_env_file="$project_root/.env.local"
replace_existing=false

if [[ "${1:-}" == "--replace" ]]; then
  replace_existing=true
fi

if [[ "$replace_existing" == false && -f "$local_env_file" ]] && grep -q '^DEEPGRAM_API_KEY=' "$local_env_file"; then
  print 'Local Deepgram configuration already exists. Nothing changed.'
  print 'Restart npm run dev so the local server reloads it.'
  print 'To replace it securely, run: npm run configure:deepgram -- --replace'
  exit 0
fi

print 'Paste the Deepgram API key for local development.'
print 'The key will not be displayed or saved in shell history.'
read -r -s 'deepgram_key?Deepgram API key: '
print

if [[ -z "$deepgram_key" || "$deepgram_key" == *$'\n'* || "$deepgram_key" == *$'\r'* ]]; then
  print -u2 'No valid key was entered. Nothing changed.'
  exit 1
fi

umask 077
temporary_env_file=$(mktemp "$project_root/.env.local.tmp.XXXXXX")
trap 'rm -f -- "$temporary_env_file"' EXIT

if [[ -f "$local_env_file" ]]; then
  while IFS= read -r env_line || [[ -n "$env_line" ]]; do
    [[ "$env_line" == DEEPGRAM_API_KEY=* ]] && continue
    print -r -- "$env_line" >> "$temporary_env_file"
  done < "$local_env_file"
fi

if [[ -s "$temporary_env_file" ]]; then
  print >> "$temporary_env_file"
fi
print -r -- "DEEPGRAM_API_KEY=$deepgram_key" >> "$temporary_env_file"
chmod 600 "$temporary_env_file"
mv -f -- "$temporary_env_file" "$local_env_file"
trap - EXIT
unset deepgram_key

print 'Local Deepgram configuration saved securely in .env.local.'
print 'Restart npm run dev, then test the voice assistant again.'
