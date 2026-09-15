import { env } from 'cloudflare:workers';
import { handleInterviewVoice } from '../../../lib/interview-voice.mjs';
export async function POST(request: Request) { return handleInterviewVoice(request, env); }
