import { create } from 'zustand'
import type { Organization } from '@/types'

const MOCK_ORGS: Organization[] = [
  { id: 'org_001', name: 'Nirantix Solutions', industry: 'Technology', employeeCount: 1240, logo: null },
  { id: 'org_002', name: 'Thrive Corp', industry: 'Finance', employeeCount: 320, logo: null },
]

interface OrgState {
  currentOrg: Organization
  orgs: Organization[]
  switchOrg: (orgId: string) => void
}

export const useOrgStore = create<OrgState>()((set, get) => ({
  currentOrg: MOCK_ORGS[0],
  orgs: MOCK_ORGS,
  switchOrg: (orgId) => {
    const org = get().orgs.find((o) => o.id === orgId)
    if (org) set({ currentOrg: org })
  },
}))
