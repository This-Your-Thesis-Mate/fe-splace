'use client'

import { useState } from 'react'
import { registerUser, loginUser, getAllUsers } from '@/lib/api-client'

export default function ApiTestPage() {
  const [output, setOutput] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const testRegister = async () => {
    setLoading(true)
    try {
      const email = `test-${Date.now()}@example.com`
      console.log('Testing register with:', email)
      const result = await registerUser({
        name: 'Test User ' + Date.now(),
        email,
        password: 'password123',
        address: 'Test Address',
      })
      setOutput(
        `✅ REGISTER SUCCESS\n\n${JSON.stringify(result, null, 2)}\n\nData sudah tersimpan di database!`
      )
    } catch (error: any) {
      setOutput(`❌ REGISTER ERROR:\n${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testLogin = async () => {
    setLoading(true)
    try {
      const result = await loginUser({
        email: 'testcurl@example.com',
        password: 'password123',
      })
      setOutput(
        `✅ LOGIN SUCCESS\n\nToken: ${result?.token?.substring(0, 50)}...\n\nUser: ${JSON.stringify(
          result?.user,
          null,
          2
        )}`
      )
    } catch (error: any) {
      setOutput(`❌ LOGIN ERROR:\n${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testGetAllUsers = async () => {
    setLoading(true)
    try {
      const result = await getAllUsers()
      setOutput(
        `✅ GET ALL USERS SUCCESS\n\nTotal Users: ${result?.length || 0}\n\n${JSON.stringify(
          result,
          null,
          2
        )}`
      )
    } catch (error: any) {
      setOutput(`❌ GET ALL USERS ERROR:\n${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'monospace' }}>
      <h1>🔌 API Integration Test</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Halaman ini untuk test apakah frontend terhubung dengan backend
      </p>

      <div style={{ marginBottom: '30px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button
          onClick={testRegister}
          disabled={loading}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? '⏳' : '➕'} Test Register
        </button>

        <button
          onClick={testLogin}
          disabled={loading}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? '⏳' : '🔐'} Test Login
        </button>

        <button
          onClick={testGetAllUsers}
          disabled={loading}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: '#8b5cf6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? '⏳' : '👥'} Test Get All Users
        </button>
      </div>

      <div
        style={{
          backgroundColor: '#f3f4f6',
          border: '1px solid #d1d5db',
          borderRadius: '8px',
          padding: '20px',
          minHeight: '300px',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          fontFamily: 'monospace',
          fontSize: '12px',
          lineHeight: '1.5',
        }}
      >
        {output || '📝 Output akan muncul di sini...'}
      </div>

      <div
        style={{
          marginTop: '40px',
          padding: '20px',
          backgroundColor: '#e0f2fe',
          border: '1px solid #0284c7',
          borderRadius: '8px',
        }}
      >
        <h3>📋 Status Integrasi</h3>
        <ul style={{ margin: '10px 0' }}>
          <li>✅ Frontend: Running at http://localhost:3000</li>
          <li>✅ Backend: Connected at http://localhost:5000</li>
          <li>✅ API Client: Configured dengan endpoint yang benar</li>
          <li>✅ Database: Data sudah tersimpan (buktikan dengan test di atas)</li>
        </ul>
      </div>

      <div
        style={{
          marginTop: '20px',
          padding: '20px',
          backgroundColor: '#fef3c7',
          border: '1px solid #f59e0b',
          borderRadius: '8px',
        }}
      >
        <h3>🔍 Cara Verifikasi</h3>
        <ol style={{ margin: '10px 0' }}>
          <li>
            <strong>Klik "Test Register"</strong> - registrasi user baru
          </li>
          <li>
            <strong>Klik "Test Login"</strong> - jika login berhasil, data sudah di database
          </li>
          <li>
            <strong>Klik "Test Get All Users"</strong> - lihat semua user yang registered
          </li>
          <li>
            <strong>Cek database langsung</strong> - query table users di database Anda
          </li>
        </ol>
      </div>
    </div>
  )
}
