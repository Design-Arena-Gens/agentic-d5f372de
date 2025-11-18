'use client'

import { useState } from 'react'
import { Phone, Plus, Trash2 } from 'lucide-react'
import { CallConfig } from '@/app/page'

interface CallSetupProps {
  onStartCall: (config: CallConfig) => void
}

export default function CallSetup({ onStartCall }: CallSetupProps) {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [purpose, setPurpose] = useState('')
  const [talkingPoints, setTalkingPoints] = useState<string[]>([''])
  const [handoffConditions, setHandoffConditions] = useState<string[]>([
    'Caller requests to speak with Manohar',
    'Silence for more than 5 seconds',
    'Unanticipated question beyond prepared context'
  ])
  const [recordingConsent, setRecordingConsent] = useState(false)

  const addTalkingPoint = () => {
    setTalkingPoints([...talkingPoints, ''])
  }

  const updateTalkingPoint = (index: number, value: string) => {
    const updated = [...talkingPoints]
    updated[index] = value
    setTalkingPoints(updated)
  }

  const removeTalkingPoint = (index: number) => {
    setTalkingPoints(talkingPoints.filter((_, i) => i !== index))
  }

  const addHandoffCondition = () => {
    setHandoffConditions([...handoffConditions, ''])
  }

  const updateHandoffCondition = (index: number, value: string) => {
    const updated = [...handoffConditions]
    updated[index] = value
    setHandoffConditions(updated)
  }

  const removeHandoffCondition = (index: number) => {
    setHandoffConditions(handoffConditions.filter((_, i) => i !== index))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const validTalkingPoints = talkingPoints.filter(tp => tp.trim() !== '')
    const validHandoffConditions = handoffConditions.filter(hc => hc.trim() !== '')

    if (!phoneNumber || !purpose || validTalkingPoints.length === 0) {
      alert('Please fill in all required fields')
      return
    }

    onStartCall({
      phoneNumber,
      purpose,
      talkingPoints: validTalkingPoints,
      handoffConditions: validHandoffConditions,
      recordingConsent
    })
  }

  return (
    <div className="max-w-4xl mx-auto bg-white/10 backdrop-blur-md rounded-xl p-8 shadow-2xl border border-white/20">
      <h2 className="text-3xl font-bold text-white mb-6">Call Configuration</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Phone Number */}
        <div>
          <label className="block text-blue-100 font-semibold mb-2">
            Phone Number *
          </label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+1 (555) 123-4567"
            className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-blue-200/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
        </div>

        {/* Purpose */}
        <div>
          <label className="block text-blue-100 font-semibold mb-2">
            Call Purpose *
          </label>
          <input
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="e.g., Follow up on AI/ML job application"
            className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-blue-200/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />
        </div>

        {/* Talking Points */}
        <div>
          <label className="block text-blue-100 font-semibold mb-2">
            Talking Points *
          </label>
          {talkingPoints.map((point, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={point}
                onChange={(e) => updateTalkingPoint(index, e.target.value)}
                placeholder={`Talking point ${index + 1}`}
                className="flex-1 px-4 py-3 rounded-lg bg-white/20 text-white placeholder-blue-200/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              {talkingPoints.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeTalkingPoint(index)}
                  className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 rounded-lg transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addTalkingPoint}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 rounded-lg transition-colors mt-2"
          >
            <Plus size={20} />
            Add Talking Point
          </button>
        </div>

        {/* Handoff Conditions */}
        <div>
          <label className="block text-blue-100 font-semibold mb-2">
            Handoff Conditions
          </label>
          {handoffConditions.map((condition, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={condition}
                onChange={(e) => updateHandoffCondition(index, e.target.value)}
                placeholder={`Handoff condition ${index + 1}`}
                className="flex-1 px-4 py-3 rounded-lg bg-white/20 text-white placeholder-blue-200/50 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                type="button"
                onClick={() => removeHandoffCondition(index)}
                className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 rounded-lg transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addHandoffCondition}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 rounded-lg transition-colors mt-2"
          >
            <Plus size={20} />
            Add Handoff Condition
          </button>
        </div>

        {/* Recording Consent */}
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="recordingConsent"
            checked={recordingConsent}
            onChange={(e) => setRecordingConsent(e.target.checked)}
            className="mt-1 w-5 h-5 rounded border-white/30 bg-white/20 text-blue-500 focus:ring-2 focus:ring-blue-400"
          />
          <label htmlFor="recordingConsent" className="text-blue-100">
            <span className="font-semibold">Recording Consent:</span> Caller will be informed that the call may be recorded and a transcript will be generated for Manohar's review.
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-lg shadow-lg transition-all transform hover:scale-105"
        >
          <Phone size={24} />
          Start Call
        </button>
      </form>
    </div>
  )
}
