import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import './DashboardPage.css'

// ── API service imports (ready for backend integration) ──
// When backend is connected, replace dummy data with:
// import { fetchSubscriptions, fetchResourceGroups, fetchResources, fetchResourceConfiguration, startDriftScan, stopDriftScan, getScanStatus } from '../services/api'

// ── Dummy data (will be replaced by API calls) ──
const SUBSCRIPTIONS = [
  { id: 'sub-1', name: 'Production - Enterprise (a1b2c3d4-...)' },
  { id: 'sub-2', name: 'Development - Team (e5f6g7h8-...)' },
  { id: 'sub-3', name: 'Staging - QA (i9j0k1l2-...)' },
]

const RESOURCE_GROUPS = {
  'sub-1': [
    { id: 'rg-1', name: 'rg-prod-eastus' },
    { id: 'rg-2', name: 'rg-prod-westeurope' },
    { id: 'rg-3', name: 'rg-prod-networking' },
  ],
  'sub-2': [
    { id: 'rg-4', name: 'rg-dev-sandbox' },
    { id: 'rg-5', name: 'rg-dev-testing' },
  ],
  'sub-3': [
    { id: 'rg-6', name: 'rg-staging-apps' },
    { id: 'rg-7', name: 'rg-staging-data' },
  ],
}

const RESOURCES = {
  'rg-1': [
    { id: 'r-1', name: 'vm-prod-web-01', type: 'Virtual Machine' },
    { id: 'r-2', name: 'sql-prod-main', type: 'SQL Database' },
    { id: 'r-3', name: 'kv-prod-secrets', type: 'Key Vault' },
  ],
  'rg-2': [
    { id: 'r-4', name: 'app-prod-api', type: 'App Service' },
    { id: 'r-5', name: 'func-prod-worker', type: 'Function App' },
  ],
  'rg-3': [
    { id: 'r-6', name: 'vnet-prod-main', type: 'Virtual Network' },
    { id: 'r-7', name: 'nsg-prod-frontend', type: 'Network Security Group' },
  ],
}

// Dummy JSON configuration data for resources
const RESOURCE_CONFIGS = {
  'rg-1': {
    resourceGroup: {
      name: 'rg-prod-eastus',
      location: 'eastus',
      tags: {
        environment: 'production',
        team: 'platform',
        costCenter: 'CC-1001'
      },
      provisioningState: 'Succeeded'
    },
    resources: [
      {
        name: 'vm-prod-web-01',
        type: 'Microsoft.Compute/virtualMachines',
        location: 'eastus',
        properties: {
          vmSize: 'Standard_D4s_v3',
          osType: 'Linux',
          osProfile: {
            computerName: 'vm-prod-web-01',
            adminUsername: 'azureuser',
            linuxConfiguration: {
              disablePasswordAuthentication: true,
              ssh: { publicKeys: ['ssh-rsa AAAA...'] }
            }
          },
          storageProfile: {
            osDisk: {
              osType: 'Linux',
              diskSizeGB: 128,
              managedDisk: { storageAccountType: 'Premium_LRS' }
            },
            dataDisks: [
              { lun: 0, diskSizeGB: 256, managedDisk: { storageAccountType: 'Premium_LRS' } }
            ]
          },
          networkProfile: {
            networkInterfaces: [
              { id: '/subscriptions/a1b2c3d4/resourceGroups/rg-prod-eastus/providers/Microsoft.Network/networkInterfaces/nic-web-01' }
            ]
          },
          diagnosticsProfile: { bootDiagnostics: { enabled: true } }
        },
        tags: { role: 'web-server', tier: 'frontend' }
      },
      {
        name: 'sql-prod-main',
        type: 'Microsoft.Sql/servers/databases',
        location: 'eastus',
        properties: {
          collation: 'SQL_Latin1_General_CP1_CI_AS',
          maxSizeBytes: 268435456000,
          status: 'Online',
          currentServiceObjectiveName: 'S3',
          requestedServiceObjectiveName: 'S3',
          backup: {
            retentionDays: 30,
            geoRedundantBackup: 'Enabled'
          },
          encryption: { status: 'Enabled', type: 'TDE' }
        },
        tags: { dataClassification: 'confidential' }
      },
      {
        name: 'kv-prod-secrets',
        type: 'Microsoft.KeyVault/vaults',
        location: 'eastus',
        properties: {
          sku: { family: 'A', name: 'standard' },
          tenantId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
          accessPolicies: [
            {
              tenantId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
              objectId: 'user-object-id-001',
              permissions: { keys: ['get', 'list'], secrets: ['get', 'list', 'set'] }
            }
          ],
          enableSoftDelete: true,
          softDeleteRetentionInDays: 90,
          enablePurgeProtection: true,
          networkAcls: {
            defaultAction: 'Deny',
            bypass: 'AzureServices',
            ipRules: [{ value: '203.0.113.0/24' }],
            virtualNetworkRules: [
              { id: '/subscriptions/a1b2c3d4/resourceGroups/rg-prod-networking/providers/Microsoft.Network/virtualNetworks/vnet-prod-main/subnets/subnet-app' }
            ]
          }
        },
        tags: { compliance: 'SOC2' }
      }
    ]
  },
  'rg-2': {
    resourceGroup: {
      name: 'rg-prod-westeurope',
      location: 'westeurope',
      tags: { environment: 'production', team: 'api', costCenter: 'CC-1002' },
      provisioningState: 'Succeeded'
    },
    resources: [
      {
        name: 'app-prod-api',
        type: 'Microsoft.Web/sites',
        location: 'westeurope',
        properties: {
          state: 'Running',
          hostNames: ['app-prod-api.azurewebsites.net'],
          httpsOnly: true,
          siteConfig: {
            linuxFxVersion: 'NODE|18-lts',
            alwaysOn: true,
            minTlsVersion: '1.2',
            ftpsState: 'Disabled',
            appSettings: [
              { name: 'NODE_ENV', value: 'production' },
              { name: 'DB_CONNECTION', value: '***REDACTED***' }
            ]
          }
        },
        tags: { service: 'api-gateway' }
      },
      {
        name: 'func-prod-worker',
        type: 'Microsoft.Web/sites',
        kind: 'functionapp',
        location: 'westeurope',
        properties: {
          state: 'Running',
          siteConfig: {
            linuxFxVersion: 'PYTHON|3.11',
            functionAppScaleLimit: 200,
            minimumElasticInstanceCount: 1
          }
        },
        tags: { service: 'background-worker' }
      }
    ]
  },
  'rg-3': {
    resourceGroup: {
      name: 'rg-prod-networking',
      location: 'eastus',
      tags: { environment: 'production', team: 'network', costCenter: 'CC-1003' },
      provisioningState: 'Succeeded'
    },
    resources: [
      {
        name: 'vnet-prod-main',
        type: 'Microsoft.Network/virtualNetworks',
        location: 'eastus',
        properties: {
          addressSpace: { addressPrefixes: ['10.0.0.0/16'] },
          subnets: [
            { name: 'subnet-app', addressPrefix: '10.0.1.0/24', networkSecurityGroup: { id: '...nsg-prod-frontend' } },
            { name: 'subnet-data', addressPrefix: '10.0.2.0/24', serviceEndpoints: ['Microsoft.Sql', 'Microsoft.KeyVault'] },
            { name: 'subnet-gateway', addressPrefix: '10.0.3.0/24' }
          ],
          enableDdosProtection: true
        }
      },
      {
        name: 'nsg-prod-frontend',
        type: 'Microsoft.Network/networkSecurityGroups',
        location: 'eastus',
        properties: {
          securityRules: [
            { name: 'AllowHTTPS', priority: 100, direction: 'Inbound', access: 'Allow', protocol: 'Tcp', destinationPortRange: '443', sourceAddressPrefix: '*' },
            { name: 'AllowHTTP', priority: 110, direction: 'Inbound', access: 'Allow', protocol: 'Tcp', destinationPortRange: '80', sourceAddressPrefix: '*' },
            { name: 'AllowSSH', priority: 200, direction: 'Inbound', access: 'Allow', protocol: 'Tcp', destinationPortRange: '22', sourceAddressPrefix: '203.0.113.0/24' },
            { name: 'DenyAllInbound', priority: 4096, direction: 'Inbound', access: 'Deny', protocol: '*', destinationPortRange: '*', sourceAddressPrefix: '*' }
          ]
        }
      }
    ]
  }
}

const LIVE_EVENTS_TEMPLATE = [
  { type: 'scan', message: 'Initiating configuration fetch...', icon: 'scan' },
  { type: 'connect', message: 'Connecting to Azure Resource Manager API...', icon: 'connect' },
  { type: 'fetch', message: 'Fetching resource group configuration...', icon: 'fetch' },
  { type: 'fetch', message: 'Enumerating resources in resource group...', icon: 'fetch' },
  { type: 'compare', message: 'Loading resource configurations...', icon: 'compare' },
  { type: 'fetch', message: 'Fetching detailed properties for each resource...', icon: 'fetch' },
  { type: 'compare', message: 'Processing network security rules...', icon: 'compare' },
  { type: 'fetch', message: 'Fetching tags and metadata...', icon: 'fetch' },
  { type: 'compare', message: 'Building configuration JSON...', icon: 'compare' },
  { type: 'complete', message: 'Configuration loaded successfully. Displaying results.', icon: 'done' },
]

export default function DashboardPage() {
  const navigate = useNavigate()
  const [subscription, setSubscription] = useState('')
  const [resourceGroup, setResourceGroup] = useState('')
  const [resource, setResource] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [configData, setConfigData] = useState(null)
  const [liveEvents, setLiveEvents] = useState([])
  const [scanProgress, setScanProgress] = useState(0)
  const [expandedNodes, setExpandedNodes] = useState(new Set())
  const liveLogRef = useRef(null)
  const scanIntervalRef = useRef(null)

  const availableRGs = subscription ? (RESOURCE_GROUPS[subscription] || []) : []
  const availableResources = resourceGroup ? (RESOURCES[resourceGroup] || []) : []

  /**
   * Submit handler — triggers configuration fetch.
   * 
   * Backend integration:
   * Replace the dummy data logic with:
   *   const data = await fetchResourceConfiguration(subscription, resourceGroup, resource)
   *   setConfigData(data)
   * 
   * The full backend flow will be:
   *   1. Button clicked
   *   2. fetch() sends HTTPS request to Azure Function
   *   3. Azure Function receives it (decision engine)
   *   4. Function triggers Azure Logic App
   *   5. Data comes back
   *   6. Displayed in UI
   */
  const handleSubmit = () => {
    if (!subscription || !resourceGroup) return

    setIsScanning(true)
    setConfigData(null)
    setLiveEvents([])
    setScanProgress(0)
    setExpandedNodes(new Set())

    let eventIndex = 0
    scanIntervalRef.current = setInterval(() => {
      if (eventIndex < LIVE_EVENTS_TEMPLATE.length) {
        const event = {
          ...LIVE_EVENTS_TEMPLATE[eventIndex],
          timestamp: new Date().toLocaleTimeString(),
          id: Date.now() + eventIndex,
        }
        setLiveEvents(prev => [...prev, event])
        setScanProgress(((eventIndex + 1) / LIVE_EVENTS_TEMPLATE.length) * 100)
        eventIndex++
      } else {
        clearInterval(scanIntervalRef.current)
        setIsScanning(false)
        // Load dummy config data — replace with API call
        const config = RESOURCE_CONFIGS[resourceGroup]
        if (config) {
          // If a specific resource is selected, filter to just that resource
          if (resource) {
            const selectedRes = config.resources.find(r => r.name === RESOURCES[resourceGroup]?.find(x => x.id === resource)?.name)
            setConfigData(selectedRes || config)
          } else {
            setConfigData(config)
          }
        }
      }
    }, 600)
  }

  const handleStop = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current)
    }
    setIsScanning(false)
    const stopEvent = {
      type: 'stop',
      message: 'Operation stopped by user.',
      icon: 'stop',
      timestamp: new Date().toLocaleTimeString(),
      id: Date.now(),
    }
    setLiveEvents(prev => [...prev, stopEvent])
  }

  useEffect(() => {
    if (liveLogRef.current) {
      liveLogRef.current.scrollTop = liveLogRef.current.scrollHeight
    }
  }, [liveEvents])

  useEffect(() => {
    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current)
    }
  }, [])

  // JSON tree toggle
  const toggleNode = (path) => {
    setExpandedNodes(prev => {
      const next = new Set(prev)
      next.has(path) ? next.delete(path) : next.add(path)
      return next
    })
  }

  const expandAll = () => {
    const paths = []
    const collectPaths = (obj, prefix = '') => {
      if (obj && typeof obj === 'object') {
        paths.push(prefix)
        Object.entries(obj).forEach(([key, val]) => {
          collectPaths(val, prefix ? `${prefix}.${key}` : key)
        })
      }
    }
    if (configData) collectPaths(configData)
    setExpandedNodes(new Set(paths))
  }

  const collapseAll = () => {
    setExpandedNodes(new Set())
  }

  // Render JSON tree recursively
  const renderJsonTree = (data, path = '', depth = 0) => {
    if (data === null || data === undefined) {
      return <span className="json-null">null</span>
    }

    if (typeof data === 'boolean') {
      return <span className="json-bool">{String(data)}</span>
    }

    if (typeof data === 'number') {
      return <span className="json-number">{data}</span>
    }

    if (typeof data === 'string') {
      return <span className="json-string">"{data}"</span>
    }

    if (Array.isArray(data)) {
      const isExpanded = expandedNodes.has(path)
      if (data.length === 0) {
        return <span className="json-bracket">[]</span>
      }
      return (
        <span className="json-array">
          <button className="json-toggle" onClick={() => toggleNode(path)}>
            <span className={`json-arrow ${isExpanded ? 'expanded' : ''}`}>▶</span>
          </button>
          <span className="json-bracket">[</span>
          <span className="json-count">{data.length} items</span>
          {isExpanded && (
            <div className="json-children">
              {data.map((item, index) => (
                <div key={index} className="json-entry" style={{ paddingLeft: `${(depth + 1) * 16}px` }}>
                  <span className="json-index">{index}: </span>
                  {renderJsonTree(item, `${path}[${index}]`, depth + 1)}
                </div>
              ))}
            </div>
          )}
          {isExpanded && <span className="json-bracket" style={{ paddingLeft: `${depth * 16}px` }}>]</span>}
        </span>
      )
    }

    if (typeof data === 'object') {
      const entries = Object.entries(data)
      const isExpanded = expandedNodes.has(path)
      if (entries.length === 0) {
        return <span className="json-bracket">{'{}'}</span>
      }
      return (
        <span className="json-object">
          <button className="json-toggle" onClick={() => toggleNode(path)}>
            <span className={`json-arrow ${isExpanded ? 'expanded' : ''}`}>▶</span>
          </button>
          <span className="json-bracket">{'{'}</span>
          <span className="json-count">{entries.length} properties</span>
          {isExpanded && (
            <div className="json-children">
              {entries.map(([key, value]) => (
                <div key={key} className="json-entry" style={{ paddingLeft: `${(depth + 1) * 16}px` }}>
                  <span className="json-key">"{key}"</span>
                  <span className="json-colon">: </span>
                  {renderJsonTree(value, path ? `${path}.${key}` : key, depth + 1)}
                </div>
              ))}
            </div>
          )}
          {isExpanded && <span className="json-bracket" style={{ paddingLeft: `${depth * 16}px` }}>{'}'}</span>}
        </span>
      )
    }

    return <span>{String(data)}</span>
  }

  const getEventIcon = (icon) => {
    switch (icon) {
      case 'scan':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
        )
      case 'connect':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        )
      case 'fetch':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        )
      case 'compare':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 3h5v5M8 3H3v5M3 16v5h5M21 16v5h-5" />
          </svg>
        )
      case 'done':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        )
      case 'stop':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <div className="dashboard">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main area */}
      <div className="dashboard-main-wrapper">
        {/* Top Navbar */}
        <nav className="dashboard-nav">
          <div className="dashboard-nav-left">
            <div className="dashboard-nav-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ct-coral-blue)" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <span>Drift Scanner</span>
            </div>
          </div>
          <div className="dashboard-nav-right">
            <div className="dashboard-nav-status">
              <div className={`dashboard-status-dot ${isScanning ? 'scanning' : ''}`} />
              <span>{isScanning ? 'Scanning...' : 'Ready'}</span>
            </div>
            <button className="dashboard-nav-avatar" onClick={() => navigate('/')} title="Sign Out">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <div className="dashboard-body">
          {/* Left Panel - Controls */}
          <aside className="dashboard-sidebar">
            <div className="sidebar-header">
              <h2 className="sidebar-title">Resource Selection</h2>
              <p className="sidebar-desc">Select Azure resources to fetch configuration</p>
            </div>

            <div className="sidebar-form">
              {/* Subscription */}
              <div className="form-group">
                <label className="form-label">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
                  </svg>
                  Subscription <span className="form-required">*</span>
                </label>
                <select
                  id="subscription-select"
                  className="form-select"
                  value={subscription}
                  onChange={(e) => {
                    setSubscription(e.target.value)
                    setResourceGroup('')
                    setResource('')
                    setConfigData(null)
                  }}
                >
                  <option value="">Select a subscription...</option>
                  {SUBSCRIPTIONS.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Resource Group */}
              <div className="form-group">
                <label className="form-label">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                  </svg>
                  Resource Group <span className="form-required">*</span>
                </label>
                <select
                  id="resource-group-select"
                  className="form-select"
                  value={resourceGroup}
                  onChange={(e) => {
                    setResourceGroup(e.target.value)
                    setResource('')
                    setConfigData(null)
                  }}
                  disabled={!subscription}
                >
                  <option value="">Select a resource group...</option>
                  {availableRGs.map(rg => (
                    <option key={rg.id} value={rg.id}>{rg.name}</option>
                  ))}
                </select>
              </div>

              {/* Resource (optional) */}
              <div className="form-group">
                <label className="form-label">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  </svg>
                  Resource <span className="form-optional">(optional)</span>
                </label>
                <select
                  id="resource-select"
                  className="form-select"
                  value={resource}
                  onChange={(e) => setResource(e.target.value)}
                  disabled={!resourceGroup}
                >
                  <option value="">All resources</option>
                  {availableResources.map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.type})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="sidebar-actions">
              <button
                id="submit-button"
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={!subscription || !resourceGroup || isScanning}
              >
                {isScanning ? (
                  <>
                    <div className="btn-spinner" />
                    <span>Fetching...</span>
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                    <span>Submit</span>
                  </>
                )}
              </button>
              <button
                id="stop-button"
                className="btn btn-danger"
                onClick={handleStop}
                disabled={!isScanning}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                </svg>
                <span>Stop</span>
              </button>
            </div>

            {/* Progress */}
            {isScanning && (
              <div className="sidebar-progress">
                <div className="progress-header">
                  <span className="progress-label">Progress</span>
                  <span className="progress-value">{Math.round(scanProgress)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${scanProgress}%` }} />
                </div>
              </div>
            )}

            {/* Resource summary stats */}
            {configData && !isScanning && (
              <div className="sidebar-stats">
                <div className="stat-card stat-info">
                  <div className="stat-number">
                    {configData.resources ? configData.resources.length : 1}
                  </div>
                  <div className="stat-label">Resources</div>
                </div>
                <div className="stat-card stat-success">
                  <div className="stat-number">
                    {configData.resourceGroup ? Object.keys(configData.resourceGroup.tags || {}).length : Object.keys(configData.tags || {}).length}
                  </div>
                  <div className="stat-label">Tags</div>
                </div>
                <div className="stat-card stat-medium">
                  <div className="stat-number">
                    {configData.resourceGroup?.location || configData.location || '—'}
                  </div>
                  <div className="stat-label">Region</div>
                </div>
              </div>
            )}
          </aside>

          {/* Right Panel - Results */}
          <main className="dashboard-main">
            {/* Configuration JSON Panel */}
            <section className="panel panel-config">
              <div className="panel-header">
                <div className="panel-header-left">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ct-coral-blue)" strokeWidth="2">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                  <h3>Resource Configuration</h3>
                </div>
                {configData && (
                  <div className="panel-header-actions">
                    <button className="panel-action-btn" onClick={expandAll} title="Expand All">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
                      </svg>
                      <span>Expand</span>
                    </button>
                    <button className="panel-action-btn" onClick={collapseAll} title="Collapse All">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" /><line x1="14" y1="10" x2="21" y2="3" /><line x1="3" y1="21" x2="10" y2="14" />
                      </svg>
                      <span>Collapse</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="panel-body panel-body-json">
                {!configData && !isScanning && (
                  <div className="panel-empty">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--ct-grey-300)" strokeWidth="1.5">
                      <polyline points="16 18 22 12 16 6" />
                      <polyline points="8 6 2 12 8 18" />
                    </svg>
                    <p>Select resources and submit to view detailed JSON configuration</p>
                  </div>
                )}

                {isScanning && !configData && (
                  <div className="panel-scanning">
                    <div className="scanning-indicator">
                      <div className="scanning-ring" />
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--ct-coral-blue)" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                      </svg>
                    </div>
                    <p>Fetching resource configuration...</p>
                  </div>
                )}

                {configData && (
                  <div className="json-tree">
                    {renderJsonTree(configData)}
                  </div>
                )}
              </div>
            </section>

            {/* Live Changes Panel */}
            <section className="panel panel-live">
              <div className="panel-header">
                <div className="panel-header-left">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ct-coral-blue)" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                  <h3>Live Activity</h3>
                  {isScanning && <div className="live-indicator" />}
                </div>
                <span className="panel-badge">{liveEvents.length} events</span>
              </div>

              <div className="panel-body panel-body-log" ref={liveLogRef}>
                {liveEvents.length === 0 && (
                  <div className="panel-empty">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--ct-grey-300)" strokeWidth="1.5">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                    <p>Activity log will appear here during operations</p>
                  </div>
                )}

                {liveEvents.map((event) => (
                  <div key={event.id} className={`log-entry log-entry-${event.type}`}>
                    <span className="log-time">{event.timestamp}</span>
                    <span className="log-icon">{getEventIcon(event.icon)}</span>
                    <span className="log-message">{event.message}</span>
                  </div>
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  )
}
