'use client'

import { useState } from 'react'
import CallSetup from '@/components/CallSetup'
import ActiveCall from '@/components/ActiveCall'
import CallSummary from '@/components/CallSummary'

export type CallConfig = {
  phoneNumber: string
  purpose: string
  talkingPoints: string[]
  handoffConditions: string[]
  recordingConsent: boolean
}

export type CallStatus = 'setup' | 'active' | 'completed'

export type CallTranscript = {
  timestamp: string
  speaker: 'assistant' | 'caller'
  message: string
}

export default function Home() {
  const [status, setStatus] = useState<CallStatus>('setup')
  const [config, setConfig] = useState<CallConfig | null>(null)
  const [transcript, setTranscript] = useState<CallTranscript[]>([])

  const startCall = (callConfig: CallConfig) => {
    setConfig(callConfig)
    setStatus('active')
    setTranscript([])
  }

  const endCall = () => {
    setStatus('completed')
  }

  const resetCall = () => {
    setStatus('setup')
    setConfig(null)
    setTranscript([])
  }

  const addTranscriptEntry = (entry: CallTranscript) => {
    setTranscript(prev => [...prev, entry])
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-2">NovaCall</h1>
          <p className="text-blue-200 text-lg">Real-time Conversational Assistant for Manohar Kumar Sah</p>
        </header>

        {status === 'setup' && <CallSetup onStartCall={startCall} />}
        {status === 'active' && config && (
          <ActiveCall
            config={config}
            onEndCall={endCall}
            transcript={transcript}
            addTranscriptEntry={addTranscriptEntry}
          />
        )}
        {status === 'completed' && config && (
          <CallSummary
            config={config}
            transcript={transcript}
            onReset={resetCall}
          />
        )}
      </div>
    </main>
  )
}
