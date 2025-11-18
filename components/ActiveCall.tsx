'use client'

import { useState, useEffect, useRef } from 'react'
import { PhoneOff, Mic, MicOff, AlertTriangle, PhoneForwarded } from 'lucide-react'
import { CallConfig, CallTranscript } from '@/app/page'

interface ActiveCallProps {
  config: CallConfig
  onEndCall: () => void
  transcript: CallTranscript[]
  addTranscriptEntry: (entry: CallTranscript) => void
}

export default function ActiveCall({ config, onEndCall, transcript, addTranscriptEntry }: ActiveCallProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [silenceDuration, setSilenceDuration] = useState(0)
  const [handoffTriggered, setHandoffTriggered] = useState(false)
  const [currentTalkingPointIndex, setCurrentTalkingPointIndex] = useState(0)
  const transcriptEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Initialize call
    if (config.recordingConsent) {
      const consent = {
        timestamp: new Date().toISOString(),
        speaker: 'assistant' as const,
        message: 'Hello, this call may be recorded for quality and review purposes. Is that okay with you?'
      }
      addTranscriptEntry(consent)
      speak(consent.message)
    }

    const opening = {
      timestamp: new Date().toISOString(),
      speaker: 'assistant' as const,
      message: `Hello! I'm calling on behalf of Manohar Kumar Sah regarding ${config.purpose}. Do you have a moment to talk?`
    }

    setTimeout(() => {
      addTranscriptEntry(opening)
      speak(opening.message)
    }, config.recordingConsent ? 3000 : 0)

    // Call duration timer
    const durationInterval = setInterval(() => {
      setCallDuration(prev => prev + 1)
    }, 1000)

    return () => clearInterval(durationInterval)
  }, [])

  useEffect(() => {
    // Silence detection
    if (!isSpeaking && isListening) {
      const silenceInterval = setInterval(() => {
        setSilenceDuration(prev => {
          const newDuration = prev + 1
          if (newDuration >= 5 && !handoffTriggered) {
            triggerHandoff('Silence detected for more than 5 seconds')
          }
          return newDuration
        })
      }, 1000)

      return () => clearInterval(silenceInterval)
    } else {
      setSilenceDuration(0)
    }
  }, [isSpeaking, isListening, handoffTriggered])

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript])

  const speak = (text: string) => {
    setIsSpeaking(true)
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.95
      utterance.pitch = 1
      utterance.volume = 1
      utterance.onend = () => {
        setIsSpeaking(false)
        setIsListening(true)
      }
      window.speechSynthesis.speak(utterance)
    } else {
      setTimeout(() => {
        setIsSpeaking(false)
        setIsListening(true)
      }, text.length * 50)
    }
  }

  const triggerHandoff = (reason: string) => {
    setHandoffTriggered(true)
    const handoffMessage = {
      timestamp: new Date().toISOString(),
      speaker: 'assistant' as const,
      message: `Let me connect you directly with Manohar. (Handoff triggered: ${reason})`
    }
    addTranscriptEntry(handoffMessage)
    speak('Let me connect you directly with Manohar.')

    setTimeout(() => {
      onEndCall()
    }, 3000)
  }

  const handleSimulateCallerResponse = (response: string) => {
    const callerEntry: CallTranscript = {
      timestamp: new Date().toISOString(),
      speaker: 'caller',
      message: response
    }
    addTranscriptEntry(callerEntry)
    setIsListening(false)
    setSilenceDuration(0)

    // Check for handoff conditions
    if (response.toLowerCase().includes('speak with manohar') ||
        response.toLowerCase().includes('talk to manohar')) {
      triggerHandoff('Caller requested to speak with Manohar')
      return
    }

    // Check if question is beyond context
    const isRelevant = config.talkingPoints.some(point =>
      response.toLowerCase().includes(point.toLowerCase().split(' ')[0])
    )

    if (!isRelevant && response.includes('?')) {
      const clarification = {
        timestamp: new Date().toISOString(),
        speaker: 'assistant' as const,
        message: "I'm helping Manohar with scheduling and general inquiries. Could you clarify your question?"
      }
      addTranscriptEntry(clarification)
      speak(clarification.message)
      return
    }

    // Respond with next talking point
    if (currentTalkingPointIndex < config.talkingPoints.length) {
      const responseMessage = {
        timestamp: new Date().toISOString(),
        speaker: 'assistant' as const,
        message: naturalizeResponse(config.talkingPoints[currentTalkingPointIndex])
      }
      addTranscriptEntry(responseMessage)
      speak(responseMessage.message)
      setCurrentTalkingPointIndex(prev => prev + 1)
    } else {
      const closing = {
        timestamp: new Date().toISOString(),
        speaker: 'assistant' as const,
        message: "Thank you for your time. Is there anything else I can help you with today?"
      }
      addTranscriptEntry(closing)
      speak(closing.message)
    }
  }

  const naturalizeResponse = (talkingPoint: string): string => {
    const variations = [
      `Great! ${talkingPoint}`,
      `I'd like to mention that ${talkingPoint}`,
      `Just to add, ${talkingPoint}`,
      `Also, ${talkingPoint}`,
      talkingPoint
    ]
    return variations[Math.floor(Math.random() * variations.length)]
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Call Status */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-2xl border border-white/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Active Call</h2>
            <p className="text-blue-200">{config.phoneNumber}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-mono text-white">{formatDuration(callDuration)}</div>
            <div className="text-sm text-blue-200">Duration</div>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${isSpeaking ? 'bg-green-500/20 text-green-200' : 'bg-gray-500/20 text-gray-300'}`}>
            {isSpeaking ? <Mic size={20} /> : <MicOff size={20} />}
            <span>{isSpeaking ? 'Assistant Speaking' : 'Assistant Silent'}</span>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${isListening ? 'bg-blue-500/20 text-blue-200' : 'bg-gray-500/20 text-gray-300'}`}>
            {isListening ? <Mic size={20} /> : <MicOff size={20} />}
            <span>{isListening ? 'Listening to Caller' : 'Not Listening'}</span>
          </div>
        </div>

        {silenceDuration > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500/20 text-yellow-200 mb-4">
            <AlertTriangle size={20} />
            <span>Silence detected: {silenceDuration}s (Handoff at 5s)</span>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={() => triggerHandoff('Manual handoff')}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 font-semibold rounded-lg transition-colors"
            disabled={handoffTriggered}
          >
            <PhoneForwarded size={20} />
            Transfer to Manohar
          </button>
          <button
            onClick={onEndCall}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors"
          >
            <PhoneOff size={20} />
            End Call
          </button>
        </div>
      </div>

      {/* Live Transcript */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-2xl border border-white/20">
        <h3 className="text-xl font-bold text-white mb-4">Live Transcript</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {transcript.map((entry, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg ${
                entry.speaker === 'assistant'
                  ? 'bg-blue-500/20 text-blue-100'
                  : 'bg-green-500/20 text-green-100'
              }`}
            >
              <div className="flex items-start justify-between mb-1">
                <span className="font-semibold">
                  {entry.speaker === 'assistant' ? 'NovaCall' : 'Caller'}
                </span>
                <span className="text-xs opacity-70">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p>{entry.message}</p>
            </div>
          ))}
          <div ref={transcriptEndRef} />
        </div>
      </div>

      {/* Simulated Caller Responses (Demo) */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-2xl border border-white/20">
        <h3 className="text-xl font-bold text-white mb-4">Simulate Caller Response (Demo)</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleSimulateCallerResponse('Yes, I have a moment.')}
            className="px-4 py-3 bg-green-500/20 hover:bg-green-500/30 text-green-200 rounded-lg transition-colors"
            disabled={!isListening || handoffTriggered}
          >
            "Yes, I have a moment"
          </button>
          <button
            onClick={() => handleSimulateCallerResponse('Can I speak with Manohar directly?')}
            className="px-4 py-3 bg-orange-500/20 hover:bg-orange-500/30 text-orange-200 rounded-lg transition-colors"
            disabled={!isListening || handoffTriggered}
          >
            "Speak with Manohar"
          </button>
          <button
            onClick={() => handleSimulateCallerResponse('What is this regarding exactly?')}
            className="px-4 py-3 bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 rounded-lg transition-colors"
            disabled={!isListening || handoffTriggered}
          >
            "What is this about?"
          </button>
          <button
            onClick={() => handleSimulateCallerResponse('Thank you for the information.')}
            className="px-4 py-3 bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 rounded-lg transition-colors"
            disabled={!isListening || handoffTriggered}
          >
            "Thank you"
          </button>
        </div>
      </div>

      {/* Talking Points Reference */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-2xl border border-white/20">
        <h3 className="text-xl font-bold text-white mb-4">Prepared Talking Points</h3>
        <ul className="space-y-2">
          {config.talkingPoints.map((point, index) => (
            <li
              key={index}
              className={`p-3 rounded-lg ${
                index < currentTalkingPointIndex
                  ? 'bg-green-500/20 text-green-200 line-through'
                  : index === currentTalkingPointIndex
                  ? 'bg-yellow-500/20 text-yellow-200 font-semibold'
                  : 'bg-gray-500/20 text-gray-300'
              }`}
            >
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
