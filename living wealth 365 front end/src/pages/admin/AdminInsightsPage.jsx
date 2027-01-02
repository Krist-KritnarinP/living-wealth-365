import { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  Users,
  ShieldCheck,
  EyeOff,
  Eye,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import { adminInsightsApi } from '../../api';
import { useToast } from '../../context/ToastContext';
import BoardOverviewTab from '../../components/admin/insights/BoardOverviewTab';
import MemberDirectoryTab from '../../components/admin/insights/MemberDirectoryTab';
import UserTimelineDrawer from '../../components/admin/insights/UserTimelineDrawer';
import SecurityLogsTab from '../../components/admin/insights/SecurityLogsTab';
import AccountSecurityCard from '../../components/account/AccountSecurityCard';

const TABS = [
  { key: 'overview', label: 'ภาพรวม & กราฟ', icon: BarChart3 },
  { key: 'members', label: 'ทำเนียบสมาชิก', icon: Users },
  { key: 'security', label: 'ความปลอดภัย & Audit', icon: ShieldCheck },
];

export default function AdminInsightsPage() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [privacyMode, setPrivacyMode] = useState(false);

  // Overview state
  const [range, setRange] = useState('30d');
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  // Members state
  const [memberFilters, setMemberFilters] = useState({
    q: '',
    status: 'ALL',
    hasLead: 'ALL',
    page: 1,
  });
  const [membersData, setMembersData] = useState(null);
  const [membersLoading, setMembersLoading] = useState(false);

  // Timeline Drawer state
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineData, setTimelineData] = useState(null);

  // Security Logs state
  const [securityData, setSecurityData] = useState(null);
  const [securityLoading, setSecurityLoading] = useState(false);

  const loadOverview = useCallback(async (selectedRange = range) => {
    setOverviewLoading(true);
    try {
      const data = await adminInsightsApi.getOverview(selectedRange);
      setOverview(data);
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถโหลดข้อมูลภาพรวมได้', 'error');
    } finally {
      setOverviewLoading(false);
    }
  }, [range, showToast]);

  const loadMembers = useCallback(async (f = memberFilters) => {
    setMembersLoading(true);
    try {
      const data = await adminInsightsApi.getMembers(f);
      setMembersData(data);
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถโหลดรายชื่อสมาชิกได้', 'error');
    } finally {
      setMembersLoading(false);
    }
  }, [memberFilters, showToast]);

  const loadSecurity = useCallback(async () => {
    setSecurityLoading(true);
    try {
      const data = await adminInsightsApi.getSecurityLogs();
      setSecurityData(data);
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถโหลดบันทึกความปลอดภัยได้', 'error');
    } finally {
      setSecurityLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (activeTab !== 'overview') return undefined;
    const timer = setTimeout(() => loadOverview(range), 0);
    return () => clearTimeout(timer);
  }, [activeTab, range, loadOverview]);

  useEffect(() => {
    if (activeTab === 'members') {
      const timer = setTimeout(() => loadMembers(memberFilters), 180);
      return () => clearTimeout(timer);
    }
  }, [activeTab, memberFilters, loadMembers]);

  useEffect(() => {
    if (activeTab !== 'security') return undefined;
    const timer = setTimeout(() => loadSecurity(), 0);
    return () => clearTimeout(timer);
  }, [activeTab, loadSecurity]);

  const handleRefresh = () => {
    if (activeTab === 'overview') loadOverview(range);
    else if (activeTab === 'members') loadMembers(memberFilters);
    else loadSecurity();
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const blob = await adminInsightsApi.downloadBoardCsv(range);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lw365-insights-${range}-anonymized.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('ส่งออกรายงานภาพรวมแบบไม่ระบุตัวตนเรียบร้อยแล้ว', 'success');
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถส่งออกรายงานได้', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleOpenTimeline = async (member) => {
    setTimelineOpen(true);
    setTimelineLoading(true);
    setTimelineData(null);
    try {
      const data = await adminInsightsApi.getMemberTimeline(member.id);
      setTimelineData(data);
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถโหลด Log รายบุคคลได้', 'error');
      setTimelineOpen(false);
    } finally {
      setTimelineLoading(false);
    }
  };

  const handleRevealPii = async (memberId, password, reason) => {
    const res = await adminInsightsApi.revealPii(memberId, password, reason);
    showToast('ยืนยันตัวตนสำเร็จและบันทึกประวัติการเข้าถึงลง Audit Log แล้ว', 'info');
    return res;
  };

  const handleToggleSuspend = async (member) => {
    try {
      const res = await adminInsightsApi.toggleSuspend(member.id, !member.isSuspended);
      showToast(res.message, 'success');
      loadMembers(memberFilters);
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถเปลี่ยนสถานะบัญชีได้', 'error');
    }
  };

  return (
    <DashboardLayout type="admin">
      <div className="space-y-6 w-full">
        {/* Header + Privacy Mode Toggle */}
        <div className="border-b border-base-300/50 pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="editorial-display text-2xl sm:text-3xl font-extrabold text-primary">
              ศูนย์วิเคราะห์ข้อมูล สมาชิก &amp; ความปลอดภัย
            </h1>
            <p className="text-sm text-base-content/75">
              ติดตามภาพรวมผู้เข้าชม (Non-User &amp; สมาชิก), รายชื่อผู้สมัคร, Log Analysis รายบุคคล และความปลอดภัยมาตรฐาน PDPA
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPrivacyMode((p) => !p)}
              className={`btn btn-sm rounded-xl font-bold gap-2 ${
                privacyMode
                  ? 'btn-secondary text-secondary-content'
                  : 'btn-outline'
              }`}
              title="ซ่อนชื่อและข้อมูลส่วนตัวทั้งหมดเผื่อแคปหน้าจอส่งให้ผู้อื่นดู"
            >
              {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{privacyMode ? 'โหมดปิดบังข้อมูล: เปิด' : 'โหมดปิดบังข้อมูล'}</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              className="btn btn-ghost btn-sm btn-square rounded-xl"
              title="รีเฟรชข้อมูล"
              aria-label="รีเฟรชข้อมูล"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`btn btn-sm rounded-2xl font-bold gap-2 px-4 ${
                  active
                    ? 'btn-primary text-primary-content shadow-sm'
                    : 'btn-ghost bg-base-200/60 text-base-content/80 hover:text-primary'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        {activeTab === 'overview' && (
          <BoardOverviewTab
            overview={overview}
            loading={overviewLoading}
            range={range}
            onRangeChange={setRange}
            onExportCsv={handleExportCsv}
            exporting={exporting}
          />
        )}

        {activeTab === 'members' && (
          <MemberDirectoryTab
            membersData={membersData}
            loading={membersLoading}
            filters={memberFilters}
            onFilterChange={setMemberFilters}
            privacyMode={privacyMode}
            onSelectTimeline={handleOpenTimeline}
            onRevealPii={handleRevealPii}
            onToggleSuspend={handleToggleSuspend}
          />
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <AccountSecurityCard />
            <SecurityLogsTab securityData={securityData} loading={securityLoading} />
          </div>
        )}
      </div>

      {/* User Log Analysis Drawer */}
      <UserTimelineDrawer
        open={timelineOpen}
        loading={timelineLoading}
        data={timelineData}
        privacyMode={privacyMode}
        onClose={() => setTimelineOpen(false)}
      />
    </DashboardLayout>
  );
}
