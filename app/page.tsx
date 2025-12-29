'use client'

import { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Project {
  id: string
  name: string
  client: string
  amount: number
  status: 'pending' | 'in-progress' | 'completed' | 'paid'
  date: string
  category: string
}

interface Insight {
  type: 'success' | 'warning' | 'info'
  message: string
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([])
  const [showForm, setShowForm] = useState(false)
  const [newProject, setNewProject] = useState({
    name: '',
    client: '',
    amount: '',
    status: 'pending' as Project['status'],
    category: 'web-development'
  })
  const [insights, setInsights] = useState<Insight[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('freelanceProjects')
    if (stored) {
      setProjects(JSON.parse(stored))
    } else {
      const sampleData: Project[] = [
        { id: '1', name: 'Website Redesign', client: 'Tech Corp', amount: 3500, status: 'paid', date: '2024-12-15', category: 'web-development' },
        { id: '2', name: 'Mobile App', client: 'StartupXYZ', amount: 5000, status: 'completed', date: '2024-12-20', category: 'mobile-dev' },
        { id: '3', name: 'Logo Design', client: 'Brand Co', amount: 800, status: 'in-progress', date: '2024-12-25', category: 'design' },
        { id: '4', name: 'SEO Optimization', client: 'Marketing Plus', amount: 1200, status: 'pending', date: '2024-12-28', category: 'marketing' }
      ]
      setProjects(sampleData)
      localStorage.setItem('freelanceProjects', JSON.stringify(sampleData))
    }
  }, [])

  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem('freelanceProjects', JSON.stringify(projects))
      generateInsights()
    }
  }, [projects])

  const generateInsights = () => {
    const newInsights: Insight[] = []
    const totalEarnings = projects.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
    const pendingAmount = projects.filter(p => p.status === 'pending' || p.status === 'in-progress').reduce((sum, p) => sum + p.amount, 0)

    if (totalEarnings > 0) {
      newInsights.push({
        type: 'success',
        message: `You've earned $${totalEarnings.toLocaleString()} this month! Keep up the great work.`
      })
    }

    if (pendingAmount > 0) {
      newInsights.push({
        type: 'info',
        message: `You have $${pendingAmount.toLocaleString()} in pending/in-progress projects.`
      })
    }

    const avgProjectValue = projects.length > 0 ? (projects.reduce((sum, p) => sum + p.amount, 0) / projects.length).toFixed(0) : 0
    newInsights.push({
      type: 'info',
      message: `Your average project value is $${avgProjectValue}.`
    })

    const topCategory = [...projects].sort((a, b) => b.amount - a.amount)[0]?.category
    if (topCategory) {
      newInsights.push({
        type: 'success',
        message: `Your highest earning category is ${topCategory.replace('-', ' ')}.`
      })
    }

    setInsights(newInsights)
  }

  const addProject = (e: React.FormEvent) => {
    e.preventDefault()
    const project: Project = {
      id: Date.now().toString(),
      name: newProject.name,
      client: newProject.client,
      amount: parseFloat(newProject.amount),
      status: newProject.status,
      date: new Date().toISOString().split('T')[0],
      category: newProject.category
    }
    setProjects([...projects, project])
    setNewProject({ name: '', client: '', amount: '', status: 'pending', category: 'web-development' })
    setShowForm(false)
  }

  const updateProjectStatus = (id: string, status: Project['status']) => {
    setProjects(projects.map(p => p.id === id ? { ...p, status } : p))
  }

  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id))
  }

  const totalEarnings = projects.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
  const pendingEarnings = projects.filter(p => p.status === 'pending' || p.status === 'in-progress').reduce((sum, p) => sum + p.amount, 0)
  const totalProjects = projects.length

  const earningsData = projects
    .filter(p => p.status === 'paid')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(p => ({ date: p.date, amount: p.amount, name: p.name }))

  const statusData = [
    { name: 'Paid', value: projects.filter(p => p.status === 'paid').length },
    { name: 'Completed', value: projects.filter(p => p.status === 'completed').length },
    { name: 'In Progress', value: projects.filter(p => p.status === 'in-progress').length },
    { name: 'Pending', value: projects.filter(p => p.status === 'pending').length }
  ].filter(d => d.value > 0)

  const categoryData = Object.entries(
    projects.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + p.amount
      return acc
    }, {} as Record<string, number>)
  ).map(([name, amount]) => ({ name: name.replace('-', ' '), amount }))

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">💼 Freelance Earnings Agent</h1>
          <p className="text-purple-200">Your intelligent earnings tracker and financial assistant</p>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h3 className="text-purple-200 text-sm mb-2">Total Earned</h3>
            <p className="text-4xl font-bold text-white">${totalEarnings.toLocaleString()}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h3 className="text-purple-200 text-sm mb-2">Pending</h3>
            <p className="text-4xl font-bold text-yellow-300">${pendingEarnings.toLocaleString()}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h3 className="text-purple-200 text-sm mb-2">Total Projects</h3>
            <p className="text-4xl font-bold text-white">{totalProjects}</p>
          </div>
        </div>

        {/* AI Insights */}
        {insights.length > 0 && (
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-xl p-6 mb-8 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4">🤖 AI Insights</h2>
            <div className="space-y-3">
              {insights.map((insight, idx) => (
                <div key={idx} className={`p-4 rounded-lg ${
                  insight.type === 'success' ? 'bg-green-500/20' :
                  insight.type === 'warning' ? 'bg-yellow-500/20' :
                  'bg-blue-500/20'
                }`}>
                  <p className="text-white">{insight.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4">Earnings Timeline</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={earningsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff30" />
                <XAxis dataKey="date" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', border: 'none', borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="amount" stroke="#8b5cf6" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4">Project Status</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', border: 'none', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 lg:col-span-2">
            <h2 className="text-2xl font-bold text-white mb-4">Earnings by Category</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff30" />
                <XAxis dataKey="name" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', border: 'none', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="amount" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Add Project Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            {showForm ? '✕ Cancel' : '+ Add New Project'}
          </button>
        </div>

        {/* Add Project Form */}
        {showForm && (
          <form onSubmit={addProject} className="bg-white/10 backdrop-blur-lg rounded-xl p-6 mb-8 border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Project Name"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                className="bg-white/20 text-white placeholder-purple-200 rounded-lg p-3 border border-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <input
                type="text"
                placeholder="Client Name"
                value={newProject.client}
                onChange={(e) => setNewProject({ ...newProject, client: e.target.value })}
                className="bg-white/20 text-white placeholder-purple-200 rounded-lg p-3 border border-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <input
                type="number"
                placeholder="Amount"
                value={newProject.amount}
                onChange={(e) => setNewProject({ ...newProject, amount: e.target.value })}
                className="bg-white/20 text-white placeholder-purple-200 rounded-lg p-3 border border-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
              <select
                value={newProject.status}
                onChange={(e) => setNewProject({ ...newProject, status: e.target.value as Project['status'] })}
                className="bg-white/20 text-white rounded-lg p-3 border border-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="paid">Paid</option>
              </select>
              <select
                value={newProject.category}
                onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                className="bg-white/20 text-white rounded-lg p-3 border border-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="web-development">Web Development</option>
                <option value="mobile-dev">Mobile Development</option>
                <option value="design">Design</option>
                <option value="marketing">Marketing</option>
                <option value="writing">Writing</option>
                <option value="consulting">Consulting</option>
              </select>
            </div>
            <button
              type="submit"
              className="mt-4 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Add Project
            </button>
          </form>
        )}

        {/* Projects List */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-4">All Projects</h2>
          <div className="space-y-4">
            {projects.map((project) => (
              <div key={project.id} className="bg-white/5 rounded-lg p-4 border border-white/20">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{project.name}</h3>
                    <p className="text-purple-200">Client: {project.client}</p>
                    <p className="text-sm text-purple-300">{project.category.replace('-', ' ')} • {project.date}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-white">${project.amount.toLocaleString()}</span>
                    <select
                      value={project.status}
                      onChange={(e) => updateProjectStatus(project.id, e.target.value as Project['status'])}
                      className={`rounded-lg px-3 py-2 text-sm font-medium ${
                        project.status === 'paid' ? 'bg-green-600' :
                        project.status === 'completed' ? 'bg-blue-600' :
                        project.status === 'in-progress' ? 'bg-yellow-600' :
                        'bg-gray-600'
                      } text-white`}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="paid">Paid</option>
                    </select>
                    <button
                      onClick={() => deleteProject(project.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
