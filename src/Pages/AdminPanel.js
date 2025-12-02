import AuthApiService from "../api/AuthApiService";
import ProfileManagment from "../components/ProfileManagment";
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  FiHome,
  FiUsers,
  FiFolder,
  FiCheckSquare,
  FiFileText,
  FiTrendingUp,
  FiMessageSquare,
  FiImage,
  FiSettings,
  FiAward,
  FiCalendar,
  FiBarChart2,
  FiSearch,
  FiBell,
  FiUser,
  FiMenu,
  FiX,
  FiEye,
  FiDownload,
  FiArrowUpRight,
  FiFilter,
  FiPlus,
  FiActivity,
  FiLogOut,
  FiDollarSign,
  FiUpload,
} from "react-icons/fi";
import AedIcon from "../components/AedIcon";
import { useNavigate } from "react-router-dom";
import AdminChatDashboard from "../components/AdminChatDashboard";

const AdminPanel = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [showLogoutDropdown, setShowLogoutDropdown] = useState(false);
  const navigate = useNavigate();

  // Projects Management State
  const [adminProjectsData, setAdminProjectsData] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const [showProjectDetailsModal, setShowProjectDetailsModal] = useState(false);
  const [selectedProjectDetails, setSelectedProjectDetails] = useState(null);
  const [loadingProjectDetails, setLoadingProjectDetails] = useState(false);
  // Pending counts for KYC/AML
  const [pendingKyc, setPendingKyc] = useState(0);
  const [pendingAml, setPendingAml] = useState(0);

  // Users Management State
  const [usersData, setUsersData] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [platformSummary, setPlatformSummary] = useState({
    total_founders: 0,
    total_investors: 0,
    total_projects: 0,
    total_raised_amount: 0,
  });

  const [dashboardStats, setDashboardStats] = useState([
    {
      title: "No. of Founders",
      value: "0",
      subtitle: "Total registered",
      icon: <FiUsers />,
      color: "yellow",
    },
    {
      title: "No. of Investors",
      value: "0",
      subtitle: "Total registered",
      icon: <FiUsers />,
      color: "yellow",
    },
    {
      title: "Total Amount Raised",
      value: "0",
      subtitle: "Platform total",
      icon: <AedIcon className="w-4 h-4" />,
      color: "yellow",
    },
    {
      title: "Total Projects",
      value: "0",
      subtitle: "Across all stages",
      icon: <FiFolder />,
      color: "yellow",
    },
  ]);

  const [projectStages, setProjectStages] = useState([
    { stage: "Ideation", count: 0 },
    { stage: "Pre-Seed", count: 0 },
    { stage: "Seed", count: 0 },
    { stage: "Series A", count: 0 },
    { stage: "Series B", count: 0 },
    { stage: "Series C", count: 0 },
    { stage: "IPO", count: 0 },
  ]);

  const [activeProjects, setActiveProjects] = useState([]);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (activeSection !== "dashboard") return;

      setLoadingDashboard(true);
      try {
        // Fetch human counts
        const humanCounts = await AuthApiService.getHumanCounts();
        console.log("📊 Human Counts:", humanCounts);

        // Fetch stage counts
        const stageCounts = await AuthApiService.getStageCounts();
        console.log("📊 Stage Counts:", stageCounts);

        // Fetch all projects
        const projectsData = await AuthApiService.getAllProjects();
        console.log("📊 Projects Data:", projectsData);

        // Update dashboard stats
        if (humanCounts.status) {
          setDashboardStats([
            {
              title: "No. of Founders",
              value: humanCounts.founders?.toString() || "0",
              subtitle: "Total registered",
              icon: <FiUsers />,
              color: "yellow",
            },
            {
              title: "No. of Investors",
              value: humanCounts.investors?.toString() || "0",
              subtitle: "Total registered",
              icon: <FiUsers />,
              color: "yellow",
            },
            {
              title: "Total Amount Raised",
              value: humanCounts.amount_raised?.toString() || "0",
              subtitle: "Platform total",
              icon: <AedIcon className="w-4 h-4" />,
              color: "yellow",
            },
            {
              title: "Total Projects",
              value: projectsData.count?.toString() || "0",
              subtitle: "Across all stages",
              icon: <FiFolder />,
              color: "yellow",
            },
          ]);
        }

        // Update project stages
        if (stageCounts.status && stageCounts.stages) {
          setProjectStages([
            { stage: "Ideation", count: stageCounts.stages.ideation || 0 },
            { stage: "Pre-Seed", count: stageCounts.stages.pre_seed || 0 },
            { stage: "Seed", count: stageCounts.stages.seed || 0 },
            { stage: "Series A", count: stageCounts.stages.series_a || 0 },
            { stage: "Series B", count: stageCounts.stages.series_b || 0 },
            { stage: "Series C", count: stageCounts.stages.series_c || 0 },
            { stage: "IPO", count: stageCounts.stages.ipo || 0 },
          ]);
        }

        // Update active projects with status data
        if (projectsData.status && projectsData.projects) {
          const projectsWithStatus = await Promise.all(
            projectsData.projects.map(async (project) => {
              try {
                const statusData = await AuthApiService.getProjectStatus(
                  project.project_id
                );
                return {
                  ...project,
                  status_data: statusData,
                };
              } catch (error) {
                console.error(
                  `Failed to fetch status for project ${project.project_id}:`,
                  error
                );
                return project;
              }
            })
          );
          setActiveProjects(projectsWithStatus);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        alert(error.message || "Failed to load dashboard data");
      } finally {
        setLoadingDashboard(false);
      }
    };

    fetchDashboardData();
  }, [activeSection]);

  useEffect(() => {
    const isAdminLoggedIn =
      sessionStorage.getItem("isAdminLoggedIn") === "true";
    const adminUser = sessionStorage.getItem("adminUser");

    if (!isAdminLoggedIn || !adminUser) {
      console.warn(
        "⚠️ Unauthorized access to AdminPanel - redirecting to /admin-login"
      );
      navigate("/admin-login", { replace: true });
      return;
    }

    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, [navigate]);

  // Replace the useEffect with this:
  useEffect(() => {
    const fetchProjects = async () => {
      if (activeSection !== "projects" && activeSection !== "documents") return;

      setLoadingProjects(true);
      try {
        const data = await AuthApiService.getAllProjects();

        if (data.status && data.projects) {
          setAdminProjectsData(data.projects);
        } else {
          setAdminProjectsData([]);
        }
      } catch (error) {
        console.error("Failed to fetch projects:", error);
        alert(error.message || "Failed to load projects");
        setAdminProjectsData([]);
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, [activeSection]);

  // Initialize KYC/AML pending counts for menu badge on mount
  useEffect(() => {
    const mapPending = (s) => {
      const v = (s || "").toString().toLowerCase();
      return v === "submitted" || v === "pending" || v === "under review";
    };
    (async () => {
      try {
        const dk = await AuthApiService.adminGetAllKyc();
        const lk = Array.isArray(dk?.data)
          ? dk.data
          : Array.isArray(dk)
          ? dk
          : [];
        const c = lk.reduce(
          (acc, row) =>
            acc +
            (mapPending(row?.kyc_status || row?.status || row?.kyc?.status)
              ? 1
              : 0),
          0
        );
        setPendingKyc(c || 0);
      } catch {
        setPendingKyc(0);
      }
      try {
        const da = await AuthApiService.adminGetAllAml();
        const la = Array.isArray(da?.data)
          ? da.data
          : Array.isArray(da)
          ? da
          : [];
        const c = la.reduce(
          (acc, row) =>
            acc +
            (mapPending(row?.aml_status || row?.status || row?.aml?.status)
              ? 1
              : 0),
          0
        );
        setPendingAml(c || 0);
      } catch {
        setPendingAml(0);
      }
    })();
  }, []);

  // Fetch Users Overview from API
  useEffect(() => {
    const fetchUsersOverview = async () => {
      if (activeSection !== "users") return;

      setLoadingUsers(true);
      try {
        const data = await AuthApiService.getUsersOverview();

        if (data.status && data.data) {
          setUsersData(data.data);
          setPlatformSummary(data.platform_summary || {});
        } else {
          setUsersData([]);
        }
      } catch (error) {
        console.error("Failed to fetch users:", error);
        alert(error.message || "Failed to load users");
        setUsersData([]);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsersOverview();
  }, [activeSection]);

  const KycAmlSection = () => {
    const [kycList, setKycList] = useState([]);
    const [loadingKyc, setLoadingKyc] = useState(false);
    const [actionLoading, setActionLoading] = useState({});
    const [showKycModal, setShowKycModal] = useState(false);
    const [kycDetails, setKycDetails] = useState(null);
    const [searchEmail, setSearchEmail] = useState("");
    const [viewer, setViewer] = useState({
      show: false,
      url: "",
      title: "",
      type: "auto",
    });
    const [pdfPreview, setPdfPreview] = useState({
      url: "",
      loading: false,
      error: "",
    });
    const [tab, setTab] = useState("kyc");
    const [sortBy, setSortBy] = useState("latest"); // latest | oldest | status-pending | status-approved | status-rejected
    const [amlList, setAmlList] = useState([]);
    const [amlDetails, setAmlDetails] = useState(null);
    const [loadingAml, setLoadingAml] = useState(false);
    const [confirmModal, setConfirmModal] = useState({
      show: false,
      email: "",
      target: "",
      loading: false,
    });

    const mapStatus = (s) => {
      const v = (s || "").toString().toLowerCase();
      if (v === "verified" || v === "approved") return "approved";
      if (v === "returned") return "returned";
      if (v === "submitted" || v === "pending" || v === "under review")
        return "pending";
      if (v === "rejected") return "rejected";
      return "pending";
    };

    const isSubmitted = (s) => {
      const v = (s || "").toString().toLowerCase().trim();
      if (!v) return false;
      if (v.includes("not") && v.includes("submitted")) return false;
      return true; // submitted/pending/approved/rejected
    };

    const hasKycContent = (k) => {
      if (!k || typeof k !== "object") return false;
      const b = k.bank_details || k.bankDetails || {};
      const n = k.nominee_details || k.nomineeDetails || {};
      const p = k.passport_details || k.passportDetails || {};
      const anyBank =
        b.bank_account_name ||
        b.bank_account_number ||
        b.bank_name ||
        b.iban_number ||
        b.swift_code ||
        b.ifsc_code ||
        b.bank_statement_url ||
        b.bank_statement_path;
      const anyNom =
        n.nominee_name ||
        n.nominee_email ||
        n.nominee_mobile ||
        n.nominee_address ||
        n.nominee_dob ||
        n.nominee_document_url ||
        n.nominee_document_path ||
        n.nominee_id_path ||
        n.nominee_id_doc_path;
      const anyPass =
        p.passport_number ||
        p.passport_expiry ||
        p.passport_path ||
        p.passport_url ||
        k.passport_document_url ||
        k.passport_document_path ||
        k.passport_path;
      return Boolean(anyBank || anyNom || anyPass);
    };

    const mapKycItem = (row) => {
      const email =
        row?.email ||
        row?.user_email ||
        row?.user?.email ||
        row?.kyc?.email ||
        "";
      const statusRaw =
        row?.kyc_status || row?.status || row?.kyc?.status || "";
      const submitted = isSubmitted(statusRaw);
      return {
        ...row,
        _email: email,
        _status: mapStatus(statusRaw),
        _submitted: submitted,
      };
    };

    const loadKyc = useCallback(async () => {
      setLoadingKyc(true);
      try {
        const data = await AuthApiService.adminGetAllKyc();
        const listRaw = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];
        const list = listRaw.map((row, i) => ({ ...mapKycItem(row), _pos: i }));
        const enriched = [];
        for (const item of list) {
          try {
            if (item._email) {
              const st = await AuthApiService.adminGetKycStatus(item._email);
              const resolved = st?.kyc_status || st?.status;
              if (resolved) {
                let submitFlag = isSubmitted(resolved);
                // For pending statuses, verify actual content exists; otherwise, treat as not submitted
                if (submitFlag && mapStatus(resolved) === "pending") {
                  try {
                    const detail = await AuthApiService.getKycDetailsByEmail(
                      item._email
                    );
                    const k = detail?.kyc || detail || {};
                    if (!hasKycContent(k)) submitFlag = false;
                    // try derive submission timestamp
                    const t = Date.parse(
                      k.submitted_at ||
                        k.created_at ||
                        k.updated_at ||
                        k.submittedAt ||
                        k.createdAt ||
                        k.updatedAt ||
                        ""
                    );
                    item._submittedTs = Number.isNaN(t) ? undefined : t;
                  } catch {}
                }
                if (item._submittedTs === undefined) {
                  try {
                    const detail = await AuthApiService.getKycDetailsByEmail(
                      item._email
                    );
                    const k = detail?.kyc || detail || {};
                    const t = Date.parse(
                      k.submitted_at ||
                        k.created_at ||
                        k.updated_at ||
                        k.submittedAt ||
                        k.createdAt ||
                        k.updatedAt ||
                        ""
                    );
                    item._submittedTs = Number.isNaN(t) ? undefined : t;
                  } catch {}
                }
                enriched.push({
                  ...item,
                  _status: mapStatus(resolved),
                  _submitted: submitFlag,
                });
              } else {
                enriched.push(item);
              }
            } else {
              enriched.push(item);
            }
          } catch {
            enriched.push(item);
          }
        }
        setKycList(enriched);
        // Update pending KYC count (only submitted items that are pending)
        try {
          const count = enriched.filter(
            (r) => r?._submitted && r?._status === "pending"
          ).length;
          setPendingKyc(count);
        } catch {}
      } catch (e) {
        alert(e.message || "Failed to load KYC list");
        setKycList([]);
        setPendingKyc(0);
      } finally {
        setLoadingKyc(false);
      }
    }, []);

    const mapAmlItem = (row) => {
      const email =
        row?.email ||
        row?.user_email ||
        row?.user?.email ||
        row?.aml?.email ||
        "";
      const statusRaw =
        row?.aml_status || row?.status || row?.aml?.status || "";
      return { ...row, _email: email, _status: mapStatus(statusRaw) };
    };

    const loadAml = useCallback(async () => {
      setLoadingAml(true);
      try {
        const data = await AuthApiService.adminGetAllAml();
        const listRaw = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];
        const list = listRaw.map((row, i) => ({ ...mapAmlItem(row), _pos: i }));
        const enriched = [];
        for (const item of list) {
          try {
            if (item._email) {
              const st = await AuthApiService.adminGetAmlStatus(item._email);
              const resolved = st?.aml_status || st?.status;
              if (resolved) {
                // derive submission timestamp from details if available
                try {
                  const detail = await AuthApiService.adminGetAmlDetailsByEmail(
                    item._email
                  );
                  const raw =
                    (detail &&
                      (detail.data || detail.result || detail.payload)) ||
                    detail ||
                    {};
                  const a = raw.aml || raw.AML || raw;
                  const t = Date.parse(
                    a.submitted_at ||
                      a.created_at ||
                      a.updated_at ||
                      a.submittedAt ||
                      a.createdAt ||
                      a.updatedAt ||
                      ""
                  );
                  item._submittedTs = Number.isNaN(t) ? undefined : t;
                } catch {}
                enriched.push({ ...item, _status: mapStatus(resolved) });
              } else enriched.push(item);
            } else {
              enriched.push(item);
            }
          } catch {
            enriched.push(item);
          }
        }
        setAmlList(enriched);
        // Update pending AML count
        try {
          const count = enriched.filter((r) => r?._status === "pending").length;
          setPendingAml(count);
        } catch {}
      } catch (e) {
        alert(e.message || "Failed to load AML list");
        setAmlList([]);
        setPendingAml(0);
      } finally {
        setLoadingAml(false);
      }
    }, []);

    useEffect(() => {
      if (tab === "kyc") loadKyc();
      else loadAml();
    }, [tab, loadKyc, loadAml]);

    const resolveFileUrl = (filePath) => {
      if (!filePath) return "";
      if (filePath.startsWith("http://") || filePath.startsWith("https://"))
        return filePath;
      let path = filePath.startsWith("/") ? filePath : `/${filePath}`;
      const looksLikeStaticFile =
        /\.(pdf|jpe?g|png|webp|gif|svg|docx?|xlsx?|csv)$/i.test(path);
      const startsInCommonDirs =
        /^(\/uploads|\/storage|\/documents|\/files|\/media|\/kyc|\/aml)\b/i.test(
          path
        );
      const missingApiPrefix = !path.startsWith("/api/");
      if ((looksLikeStaticFile || startsInCommonDirs) && missingApiPrefix) {
        path = `/api${path}`;
      }
      const isDev = process.env.NODE_ENV !== "production";
      if (isDev) return path;
      const backendBase = process.env.REACT_APP_BACKEND_URL || "";
      const baseUrl = backendBase.endsWith("/")
        ? backendBase.slice(0, -1)
        : backendBase;
      return `${baseUrl}${path}`;
    };

    const handleView = async (email) => {
      try {
        setActionLoading((p) => ({ ...p, view: true }));
        if (tab === "kyc") {
          const d = await AuthApiService.getKycDetailsByEmail(email);
          try {
            const st = await AuthApiService.adminGetKycStatus(email);
            if (st && (st.kyc_status || st.status)) {
              d.kyc = { ...(d.kyc || {}), status: st.kyc_status || st.status };
            }
          } catch {}
          const k = d?.kyc || d || {};
          const b = k.bank_details || k.bankDetails || {};
          const n = k.nominee_details || k.nomineeDetails || {};
          // If there is no actual content, block opening modal
          if (!hasKycContent(k)) {
            alert("KYC not submitted yet for this user.");
            return;
          }
          const details = {
            ...d,
            kyc: {
              ...k,
              bank_details: b,
              nominee_details: n,
              passport_details: k.passport_details || k.passportDetails || {},
            },
            _resolved: {
              bank_statement_url: resolveFileUrl(
                b.bank_statement_url ||
                  b.bank_statement_path ||
                  k.bank_statement_url ||
                  k.bank_statement_path
              ),
              passport_url: resolveFileUrl(
                (k.passport_details &&
                  (k.passport_details.passport_path ||
                    k.passport_details.passport_url)) ||
                  k.passport_document_url ||
                  k.passportDocUrl ||
                  k.passport_document_path ||
                  k.kyc_passport_doc_path ||
                  k.passport_path ||
                  k.passport_url
              ),
              nominee_id_url: resolveFileUrl(
                n.nominee_document_url ||
                  n.nomineeDocUrl ||
                  n.nominee_document_path ||
                  n.nominee_id_card_path ||
                  n.nominee_id_path ||
                  n.nominee_id_doc_path
              ),
            },
          };
          setKycDetails(details);
        } else {
          const d = await AuthApiService.adminGetAmlDetailsByEmail(email);
          try {
            const st = await AuthApiService.adminGetAmlStatus(email);
            if (st && (st.aml_status || st.status)) {
              const resolved = st.aml_status || st.status;
              d.aml = {
                ...(d.aml || {}),
                status: resolved,
                aml_status: resolved,
              };
            }
          } catch {}
          // Support multiple possible response shapes and key styles
          const raw = (d && (d.data || d.result || d.payload)) || d || {};
          const a = raw.aml || raw.AML || raw;
          const normalized = {
            email: a.email || raw.email || "",
            status: a.status || a.aml_status || raw.status || raw.aml_status,
            source_of_funds: a.source_of_funds || a.sourceOfFunds || "",
            other_source_details:
              a.other_source_details || a.otherSourceDetails || "",
            annual_income: a.annual_income || a.annualIncome || "",
            net_worth: a.net_worth || a.netWorth || "",
            bank_statement_url:
              a.bank_statement_url ||
              a.bankStatementUrl ||
              a.bank_statement ||
              a.bankStatement ||
              a.bank_statement_path ||
              a.bankStatementPath ||
              "",
          };
          const details = {
            ...d,
            aml: { ...normalized, aml_status: normalized.status },
            _resolved: {
              bank_statement_url: resolveFileUrl(normalized.bank_statement_url),
            },
          };
          setAmlDetails(details);
        }
        setShowKycModal(true);
      } catch (e) {
        alert(
          e.message ||
            (tab === "kyc"
              ? "Failed to fetch KYC details"
              : "Failed to fetch AML details")
        );
      } finally {
        setActionLoading((p) => ({ ...p, view: false }));
      }
    };

    useEffect(() => {
      let active = true;
      const loadPdf = async () => {
        const shouldTryPdf =
          viewer.type === "pdf" || /\.pdf($|\?)/i.test(viewer.url);
        if (!viewer.show || !viewer.url || !shouldTryPdf) {
          if (pdfPreview.url) {
            try {
              URL.revokeObjectURL(pdfPreview.url);
            } catch {}
          }
          setPdfPreview({ url: "", loading: false, error: "" });
          return;
        }

        try {
          setPdfPreview({ url: "", loading: true, error: "" });
          const headers = {
            Accept: "application/pdf,application/octet-stream;q=0.9,*/*;q=0.8",
            ...AuthApiService.getAuthHeaders?.(),
          };
          if (process.env.REACT_APP_X_API_KEY) {
            headers["X-API-KEY"] = process.env.REACT_APP_X_API_KEY;
          }
          const res = await fetch(viewer.url, {
            method: "GET",
            credentials: "include",
            mode: "cors",
            headers,
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          let blob = await res.blob();
          if (!blob.type || blob.type === "application/octet-stream") {
            try {
              blob = new Blob([blob], { type: "application/pdf" });
            } catch {}
          }
          const objectUrl = URL.createObjectURL(blob);
          if (!active) return;
          setPdfPreview({ url: objectUrl, loading: false, error: "" });
        } catch (err) {
          if (!active) return;
          setPdfPreview({
            url: "",
            loading: false,
            error: err?.message || "Failed to load PDF",
          });
        }
      };

      loadPdf();
      return () => {
        active = false;
        if (pdfPreview.url) {
          try {
            URL.revokeObjectURL(pdfPreview.url);
          } catch {}
        }
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [viewer.show, viewer.url]);

    const handleCloseViewer = () => {
      if (pdfPreview.url) {
        try {
          URL.revokeObjectURL(pdfPreview.url);
        } catch {}
      }
      setPdfPreview({ url: "", loading: false, error: "" });
      setViewer({ show: false, url: "", title: "" });
    };

    const updateStatus = async (email, status) => {
      try {
        setActionLoading((p) => ({ ...p, [email]: true }));
        if (tab === "kyc") {
          await AuthApiService.adminUpdateKycApproval({ email, status });
        } else {
          await AuthApiService.adminUpdateAmlApproval({ email, status });
        }
        // confirm latest status from server
        try {
          if (tab === "kyc") {
            const st = await AuthApiService.adminGetKycStatus(email);
            const resolved = st?.kyc_status || st?.status || status;
            if (
              kycDetails &&
              (kycDetails.kyc?.email === email || kycDetails.email === email)
            )
              setKycDetails((prev) => ({
                ...prev,
                kyc: { ...(prev.kyc || {}), status: resolved },
              }));
            setKycList((prev) =>
              prev.map((r) =>
                r._email === email ? { ...r, _status: mapStatus(resolved) } : r
              )
            );
          } else {
            const st = await AuthApiService.adminGetAmlStatus(email);
            const resolved = st?.aml_status || st?.status || status;
            if (
              amlDetails &&
              (amlDetails.aml?.email === email || amlDetails.email === email)
            )
              setAmlDetails((prev) => ({
                ...prev,
                aml: { ...(prev.aml || {}), status: resolved },
              }));
            setAmlList((prev) =>
              prev.map((r) =>
                r._email === email ? { ...r, _status: mapStatus(resolved) } : r
              )
            );
          }
        } catch (_) {}
        if (tab === "kyc") await loadKyc();
        else await loadAml();
        alert(`${tab.toUpperCase()} ${status}`);
      } catch (e) {
        alert(e.message || "Failed to update KYC");
      } finally {
        setActionLoading((p) => ({ ...p, [email]: false }));
      }
    };

    // Confirmation helpers
    const openConfirm = (email, target) => {
      setConfirmModal({ show: true, email, target, loading: false });
    };
    const confirmChange = async () => {
      const { email, target } = confirmModal;
      try {
        setConfirmModal((p) => ({ ...p, loading: true }));
        await updateStatus(email, target);
      } finally {
        setConfirmModal({ show: false, email: "", target: "", loading: false });
      }
    };
    const closeConfirm = () =>
      setConfirmModal({ show: false, email: "", target: "", loading: false });

    const filtered = kycList
      .filter((k) => (tab === "kyc" ? k?._submitted : true))
      .filter((k) =>
        !searchEmail
          ? true
          : String(k?._email || "")
              .toLowerCase()
              .includes(searchEmail.toLowerCase())
      );

    const getEmail = (k) =>
      k?._email || k?.email || k?.user_email || k?.user?.email || "";
    const getStatus = (k) =>
      k?._status || mapStatus(k?.status || k?.kyc_status || k?.kyc?.status);

    const amlFiltered = amlList.filter((k) =>
      !searchEmail
        ? true
        : String(getEmail(k)).toLowerCase().includes(searchEmail.toLowerCase())
    );

    const getTimestamp = (row) => {
      if (typeof row?._submittedTs === "number") return row._submittedTs;
      const tryParse = (v) => (v ? Date.parse(v) : NaN);
      const candidates = [
        row?.updated_at,
        row?.created_at,
        row?.submitted_at,
        row?.updatedAt,
        row?.createdAt,
        row?.submittedAt,
        row?.kyc?.updated_at,
        row?.kyc?.created_at,
        row?.kyc?.submitted_at,
        row?.aml?.updated_at,
        row?.aml?.created_at,
        row?.aml?.submitted_at,
      ];
      for (const c of candidates) {
        const t = tryParse(c);
        if (!Number.isNaN(t)) return t;
      }
      // Fallback: use positional order from API (assumed latest-first)
      const pos = typeof row?._pos === "number" ? row._pos : 0;
      const base = 1_000_000_000_000; // arbitrary large
      return base - pos;
    };

    const sortItems = (items) => {
      const arr = [...items];
      const byDate = (a, b, desc = true) => {
        const ta = getTimestamp(a),
          tb = getTimestamp(b);
        return desc ? tb - ta : ta - tb;
      };
      if (sortBy === "latest") return arr.sort((a, b) => byDate(a, b, true));
      if (sortBy === "oldest") return arr.sort((a, b) => byDate(a, b, false));
      if (sortBy.startsWith("status-")) {
        const want = sortBy.replace("status-", "");
        return arr.sort((a, b) => {
          const sa = getStatus(a),
            sb = getStatus(b);
          const pa = sa === want ? 0 : 1;
          const pb = sb === want ? 0 : 1;
          if (pa !== pb) return pa - pb; // desired status first
          // tie-break by latest
          return byDate(a, b, true);
        });
      }
      return arr;
    };

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FiFileText className="mr-3 text-yellow-600" /> KYC & AML
            </h2>
            <div className="flex gap-2">
              <input
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Search email"
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
                title="Sort"
              >
                <option value="latest">Latest</option>
                <option value="oldest">Oldest</option>
                <option value="status-pending">Pending first</option>
                <option value="status-approved">Approved first</option>
                <option value="status-rejected">Rejected first</option>
                <option value="status-returned">Returned first</option>
              </select>
              <button
                onClick={tab === "kyc" ? loadKyc : loadAml}
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm"
              >
                Refresh
              </button>
            </div>
          </div>

          <div className="mb-4 flex gap-2">
            <button
              onClick={() => setTab("kyc")}
              className={`px-3 py-1 rounded-lg text-sm flex items-center gap-2 ${
                tab === "kyc"
                  ? "bg-yellow-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              <span>KYC</span>
              {pendingKyc > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {pendingKyc}
                </span>
              )}
            </button>
            <button
              onClick={() => setTab("aml")}
              className={`px-3 py-1 rounded-lg text-sm flex items-center gap-2 ${
                tab === "aml"
                  ? "bg-yellow-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              <span>AML</span>
              {pendingAml > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {pendingAml}
                </span>
              )}
            </button>
          </div>

          {(tab === "kyc" ? loadingKyc : loadingAml) ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading {tab.toUpperCase()}...</p>
            </div>
          ) : (tab === "kyc" ? filtered : amlFiltered).length === 0 ? (
            <div className="text-center py-12">
              <FiSearch className="mx-auto text-gray-400 text-5xl mb-4" />
              <p className="text-gray-600">
                No {tab.toUpperCase()} records found
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortItems(tab === "kyc" ? filtered : amlFiltered).map(
                    (row, idx) => {
                      const email = getEmail(row);
                      const status = getStatus(row);
                      return (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                status === "approved"
                                  ? "bg-green-100 text-green-800"
                                  : status === "rejected"
                                  ? "bg-red-100 text-red-800"
                                  : status === "returned"
                                  ? "bg-indigo-100 text-indigo-800"
                                  : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {status === "approved"
                                ? "approved"
                                : status === "rejected"
                                ? "rejected"
                                : status === "returned"
                                ? "returned"
                                : "pending"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleView(email)}
                                className="text-yellow-600 hover:text-yellow-900 bg-yellow-50 hover:bg-yellow-100 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
                                disabled={!!actionLoading.view}
                              >
                                <FiEye /> View
                              </button>
                              <button
                                onClick={() => openConfirm(email, "approved")}
                                disabled={
                                  !!actionLoading[email] ||
                                  status === "approved"
                                }
                                className={`${
                                  status === "approved"
                                    ? "bg-green-600 text-white cursor-not-allowed"
                                    : "bg-green-50 text-green-700 hover:bg-green-600 hover:text-white"
                                } px-3 py-1 rounded-lg transition-colors`}
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => openConfirm(email, "rejected")}
                                disabled={
                                  !!actionLoading[email] ||
                                  status === "rejected"
                                }
                                className={`${
                                  status === "rejected"
                                    ? "bg-red-600 text-white cursor-not-allowed"
                                    : "bg-red-50 text-red-700 hover:bg-red-600 hover:text-white"
                                } px-3 py-1 rounded-lg transition-colors`}
                              >
                                Reject
                              </button>
                              {tab === "kyc" && (
                                <button
                                  onClick={() => openConfirm(email, "returned")}
                                  disabled={
                                    !!actionLoading[email] ||
                                    status === "returned"
                                  }
                                  className={`${
                                    status === "returned"
                                      ? "bg-indigo-600 text-white cursor-not-allowed"
                                      : "bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white"
                                  } px-3 py-1 rounded-lg transition-colors`}
                                >
                                  Return
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          )}

          {confirmModal.show && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10000] p-4">
              <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-800 text-base">
                    Confirm Status Change
                  </h4>
                  <button
                    onClick={closeConfirm}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <FiX size={18} />
                  </button>
                </div>
                <p className="text-sm text-gray-700 mb-4">
                  Are you sure you want to set {tab.toUpperCase()} status for{" "}
                  <span className="font-medium">{confirmModal.email}</span> to{" "}
                  <span
                    className={
                      confirmModal.target === "approved"
                        ? "text-green-700 font-semibold"
                        : confirmModal.target === "rejected"
                        ? "text-red-700 font-semibold"
                        : "text-indigo-700 font-semibold"
                    }
                  >
                    {confirmModal.target}
                  </span>
                  ?
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={closeConfirm}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmChange}
                    disabled={confirmModal.loading}
                    className={`px-4 py-2 rounded-lg text-sm text-white ${
                      confirmModal.target === "approved"
                        ? "bg-green-600 hover:bg-green-700"
                        : confirmModal.target === "rejected"
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-indigo-600 hover:bg-indigo-700"
                    } disabled:opacity-70`}
                  >
                    {confirmModal.loading ? "Updating..." : "Confirm"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {viewer.show && (
            <div className="fixed inset-0 bg-black bg-opacity-70 z-[9999] flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <div className="font-semibold text-gray-800 text-sm">
                    {viewer.title}
                  </div>
                  <button
                    onClick={handleCloseViewer}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <FiX size={18} />
                  </button>
                </div>
                <div className="flex-1 overflow-auto bg-gray-50">
                  {viewer.type === "pdf" ||
                  /\.pdf($|\?)/i.test(viewer.url) ||
                  pdfPreview.url ? (
                    <div className="w-full h-[80vh]">
                      {pdfPreview.loading ? (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          Loading document...
                        </div>
                      ) : pdfPreview.error ? (
                        <div className="w-full h-full flex flex-col items-center justify-center text-center p-6">
                          <p className="text-gray-600 mb-3">{`Unable to load PDF: ${pdfPreview.error}`}</p>
                          <button
                            onClick={() =>
                              setViewer({
                                show: false,
                                url: viewer.url,
                                title: viewer.title,
                                type: "auto",
                              })
                            }
                            className="mt-2 px-4 py-2 bg-gray-200 rounded"
                          >
                            Show as Image
                          </button>
                        </div>
                      ) : (
                        <object
                          data={pdfPreview.url || undefined}
                          type="application/pdf"
                          className="w-full h-full"
                        >
                          <iframe
                            title="doc"
                            src={pdfPreview.url || undefined}
                            className="w-full h-full border-0"
                            onError={() =>
                              setPdfPreview((p) => ({
                                ...p,
                                error: "Render error",
                              }))
                            }
                          />
                        </object>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 flex items-center justify-center bg-gray-50">
                      <img
                        alt="Document"
                        src={viewer.url}
                        className="max-h-[75vh] w-auto rounded border"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {showKycModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  {tab === "kyc" ? "KYC Details" : "AML Details"}
                </h3>
                <button
                  onClick={() => {
                    setShowKycModal(false);
                    setKycDetails(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FiX size={22} />
                </button>
              </div>
              {tab === "kyc" ? (
                kycDetails ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Email</div>
                        <div className="font-medium text-gray-900">
                          {kycDetails?.kyc?.email || kycDetails?.email || ""}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Status</div>
                        {(() => {
                          const st = mapStatus(
                            kycDetails?.kyc?.status || kycDetails?.status
                          );
                          const cls =
                            st === "approved"
                              ? "bg-green-100 text-green-800"
                              : st === "rejected"
                              ? "bg-red-100 text-red-800"
                              : st === "returned"
                              ? "bg-indigo-100 text-indigo-800"
                              : "bg-yellow-100 text-yellow-800";
                          return (
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${cls}`}
                            >
                              {st === "approved"
                                ? "approved"
                                : st === "rejected"
                                ? "rejected"
                                : st === "returned"
                                ? "returned"
                                : "pending"}
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="font-semibold mb-2 text-gray-800">
                        Bank Details
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                          Account Name:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.bank_details?.bank_account_name ||
                              "—"}
                          </span>
                        </div>
                        <div>
                          Account No:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.bank_details
                              ?.bank_account_number || "—"}
                          </span>
                        </div>
                        <div>
                          Bank:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.bank_details?.bank_name || "—"}
                          </span>
                        </div>
                        <div>
                          IBAN:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.bank_details?.iban_number || "—"}
                          </span>
                        </div>
                        <div>
                          SWIFT:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.bank_details?.swift_code || "—"}
                          </span>
                        </div>
                        <div>
                          IFSC:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.bank_details?.ifsc_code || "—"}
                          </span>
                        </div>
                        {/* <div className="md:col-span-2">
                        <div className="text-sm text-gray-600 mb-1">Bank Statement</div>
                        {kycDetails?._resolved?.bank_statement_url ? (
                          <div>
                            <a href={kycDetails._resolved.bank_statement_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Open in new tab</a>
                            <button onClick={() => setViewer({ show: true, url: kycDetails._resolved.bank_statement_url, title: 'Bank Statement' })} className="ml-3 text-sm text-gray-700 underline">Preview</button>
                            <div
                              className="mt-2 cursor-pointer group"
                              onClick={() => setViewer({ show: true, url: kycDetails._resolved.bank_statement_url, title: 'Bank Statement' })}
                            >
                              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 group-hover:border-blue-300 transition-all">
                                <div className="flex items-center gap-3">
                                  <FiFileText size={20} className="text-gray-500" />
                                  <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-800">Click to preview</p>
                                    <p className="text-xs text-gray-500">PDFs and images supported</p>
                                  </div>
                                  <FiEye size={16} className="text-gray-400 group-hover:text-blue-500" />
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-500">—</span>
                        )}
                      </div> */}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="font-semibold mb-2 text-gray-800">
                        Nominee Details
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                          Name:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.nominee_details?.nominee_name ||
                              "—"}
                          </span>
                        </div>
                        <div>
                          Email:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.nominee_details?.nominee_email ||
                              "—"}
                          </span>
                        </div>
                        <div>
                          Mobile:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.nominee_details?.nominee_mobile ||
                              "—"}
                          </span>
                        </div>
                        <div>
                          Address:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.nominee_details
                              ?.nominee_address || "—"}
                          </span>
                        </div>
                        <div>
                          DOB:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.nominee_details?.nominee_dob ||
                              "—"}
                          </span>
                        </div>
                        <div className="md:col-span-2">
                          <div className="text-sm text-gray-600 mb-1">
                            Nominee ID
                          </div>
                          {kycDetails?._resolved?.nominee_id_url ? (
                            <div>
                              <div
                                className="mt-2 cursor-pointer group"
                                onClick={() => {
                                  const url =
                                    kycDetails._resolved.nominee_id_url;
                                  const isPdf = /\.pdf($|\?)/i.test(url);
                                  setViewer({
                                    show: true,
                                    url,
                                    title: "Nominee ID",
                                    type: isPdf ? "pdf" : "image",
                                  });
                                }}
                              >
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 group-hover:border-blue-300 transition-all">
                                  <div className="flex items-center gap-3">
                                    <FiFileText
                                      size={20}
                                      className="text-gray-500"
                                    />
                                    <div className="flex-1">
                                      <p className="text-sm font-medium text-gray-800">
                                        Click to preview
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        PDFs and images supported
                                      </p>
                                    </div>
                                    <FiEye
                                      size={16}
                                      className="text-gray-400 group-hover:text-blue-500"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-500">—</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="font-semibold mb-2 text-gray-800">
                        Passport
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                          Number:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.passport_details
                              ?.passport_number ||
                              kycDetails?.kyc?.passport_number ||
                              "—"}
                          </span>
                        </div>
                        <div>
                          Expiry:{" "}
                          <span className="font-medium">
                            {kycDetails?.kyc?.passport_details
                              ?.passport_expiry ||
                              kycDetails?.kyc?.passport_expiry ||
                              "—"}
                          </span>
                        </div>
                        <div className="md:col-span-2">
                          <div className="text-sm text-gray-600 mb-1">
                            Document
                          </div>
                          {kycDetails?._resolved?.passport_url ? (
                            <div>
                              <div
                                className="mt-2 cursor-pointer group"
                                onClick={() => {
                                  const url = kycDetails._resolved.passport_url;
                                  const isPdf = /\.pdf($|\?)/i.test(url);
                                  setViewer({
                                    show: true,
                                    url,
                                    title: "Passport",
                                    type: isPdf ? "pdf" : "image",
                                  });
                                }}
                              >
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 group-hover:border-blue-300 transition-all">
                                  <div className="flex items-center gap-3">
                                    <FiFileText
                                      size={20}
                                      className="text-gray-500"
                                    />
                                    <div className="flex-1">
                                      <p className="text-sm font-medium text-gray-800">
                                        Click to preview
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        PDFs and images supported
                                      </p>
                                    </div>
                                    <FiEye
                                      size={16}
                                      className="text-gray-400 group-hover:text-blue-500"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-500">—</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() =>
                          updateStatus(
                            kycDetails?.kyc?.email || kycDetails?.email,
                            "approved"
                          )
                        }
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() =>
                          updateStatus(
                            kycDetails?.kyc?.email || kycDetails?.email,
                            "rejected"
                          )
                        }
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                      >
                        Reject
                      </button>
                      <button
                    onClick={() => updateStatus(kycDetails?.kyc?.email || kycDetails?.email || "", "returned")}
                    className="px-3 py-2 rounded-lg text-sm bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white"
                  >
                    Return
                  </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-600">
                    No details
                  </div>
                )
              ) : amlDetails ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Email</div>
                      <div className="font-medium text-gray-900">
                        {amlDetails?.aml?.email || amlDetails?.email || ""}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Status</div>
                      {(() => {
                        const st = mapStatus(
                          amlDetails?.aml?.status || amlDetails?.status
                        );
                        const cls =
                          st === "approved"
                            ? "bg-green-100 text-green-800"
                            : st === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800";
                        return (
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${cls}`}
                          >
                            {st === "approved"
                              ? "approved"
                              : st === "rejected"
                              ? "rejected"
                              : "pending"}
                          </span>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="font-semibold mb-2 text-gray-800">
                      Financials
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        Annual Income:{" "}
                        <span className="font-medium">
                          {amlDetails?.aml?.annual_income || "—"}
                        </span>
                      </div>
                      <div>
                        Net Worth:{" "}
                        <span className="font-medium">
                          {amlDetails?.aml?.net_worth || "—"}
                        </span>
                      </div>
                      <div>
                        Source of Funds:{" "}
                        <span className="font-medium">
                          {amlDetails?.aml?.source_of_funds || "—"}
                        </span>
                      </div>
                      {(() => {
                        const v = (amlDetails?.aml?.other_source_details || "")
                          .toString()
                          .trim();
                        return v ? (
                          <div>
                            Other Source:{" "}
                            <span className="font-medium">{v}</span>
                          </div>
                        ) : null;
                      })()}
                      <div className="md:col-span-2">
                        <div className="text-sm text-gray-600 mb-1">
                          Bank Statement
                        </div>
                        {amlDetails?._resolved?.bank_statement_url ? (
                          <div>
                            <div
                              className="mt-2 cursor-pointer group"
                              onClick={() => {
                                const url =
                                  amlDetails._resolved.bank_statement_url;
                                const isPdf = /\.pdf($|\?)/i.test(url);
                                setViewer({
                                  show: true,
                                  url,
                                  title: "Bank Statement",
                                  type: isPdf ? "pdf" : "image",
                                });
                              }}
                            >
                              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 group-hover:border-blue-300 transition-all">
                                <div className="flex items-center gap-3">
                                  <FiFileText
                                    size={20}
                                    className="text-gray-500"
                                  />
                                  <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-800">
                                      Click to preview
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      PDFs and images supported
                                    </p>
                                  </div>
                                  <FiEye
                                    size={16}
                                    className="text-gray-400 group-hover:text-blue-500"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-500">—</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() =>
                        updateStatus(
                          amlDetails?.aml?.email || amlDetails?.email,
                          "approved"
                        )
                      }
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() =>
                        updateStatus(
                          amlDetails?.aml?.email || amlDetails?.email,
                          "rejected"
                        )
                      }
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-600">No details</div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Logout function

  const handleLogout = async () => {
    try {
      console.log("Logging out admin...");
      await AuthApiService.adminLogout();
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      // Clear local admin state
      localStorage.removeItem("adminToken");
      navigate("/admin-login", { replace: true });
    }
  };

  const handleViewProject = async (projectId) => {
    setLoadingProjectDetails(true);
    setShowProjectDetailsModal(true);

    try {
      const result = await AuthApiService.getPublicProjectDetails(projectId);
      console.log("savad check", result);
      if (result.status && result.project) {
        setSelectedProjectDetails(result.project);
      } else {
        alert("Failed to load project details");
        setShowProjectDetailsModal(false);
      }
    } catch (error) {
      console.error("Failed to fetch project details:", error);
      alert("Failed to load project details");
      setShowProjectDetailsModal(false);
    } finally {
      setLoadingProjectDetails(false);
    }
  };

  // Mock data - Clean stats like your dashboard
  const statsData = [
    { title: "Total Users", value: "2,847", change: "+12%", icon: <FiUsers /> },
    {
      title: "Active Projects",
      value: "156",
      change: "+8%",
      icon: <FiFolder />,
    },
    {
      title: "Total Revenue",
      value: "AED 245K",
      change: "+23%",
      icon: <FiTrendingUp />,
    },
    {
      title: "Pending Tasks",
      value: "23",
      change: "-5%",
      icon: <FiCheckSquare />,
    },
  ];

  // Projects data similar to your investment dashboard
  const projectsData = [
    {
      id: 1,
      title: "Wavely - AI-Powered Personalized Soundscapes",
      target: "AED 250,000",
      raised: "AED 30,122",
      progress: 12,
      rating: "4.8/5",
      status: "active",
      category: "Technology",
    },
    {
      id: 2,
      title: "Green Energy Solar Solutions",
      target: "AED 50,000,000",
      raised: "AED 0",
      progress: 0,
      rating: "Not rated",
      status: "pending",
      category: "Energy",
    },
    {
      id: 3,
      title: "Urban Farming Initiative",
      target: "AED 1,200,000",
      raised: "AED 850,000",
      progress: 71,
      rating: "4.9/5",
      status: "active",
      category: "Agriculture",
    },
  ];

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <FiHome /> },
    { id: "users", label: "Users Management", icon: <FiUsers /> },
    { id: "projects", label: "Projects Management", icon: <FiFolder /> },
    { id: "profile", label: "profile management", icon: <FiCalendar /> },
    { id: "approvals", label: "Approvals", icon: <FiCheckSquare />, badge: 5 },
    { id: "kyc-aml", label: "KYC & AML", icon: <FiFileText />, badge: 2 },
    { id: "documents", label: "Documents", icon: <FiFileText /> },
    { id: "profits", label: "Profit Tracker", icon: <FiTrendingUp /> },
    {
      id: "investments",
      label: "Investments",
      icon: <AedIcon className="w-4 h-4" />,
    },
    { id: "chats", label: "Chats", icon: <FiMessageSquare /> },
    { id: "exit-management", label: "Exit Management", icon: <FiLogOut />, badge: 0 },
    { id: "exit-management", label: "Exit Management", icon: <FiLogOut />, badge: 0 },
    { id: "gallery", label: "Gallery", icon: <FiImage /> },
    { id: "logs", label: "Logs & Stats", icon: <FiBarChart2 /> },
    { id: "showcase", label: "Investors Showcase", icon: <FiAward /> },
    { id: "meetings", label: "Meetings", icon: <FiCalendar /> },
    { id: "settings", label: "Settings", icon: <FiSettings /> },
  ];

  // Dashboard Stats from original admin panel

  const recentActivities = [
    {
      action: "New user signup",
      details: "investor@example.com (Investor)",
      time: "2025-10-28 12:10 AM",
    },
    {
      action: "Project submission",
      details: "Project 123 submitted for approval",
      time: "2025-10-27 11:45 PM",
    },
    {
      action: "KYC submission",
      details: "KYC submitted by user@example.com",
      time: "2025-10-27 10:30 PM",
    },
  ];

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  // Users Management Component
  const UsersManagement = () => {
    const [filters, setFilters] = useState({
      userType: "",
      status: "",
    });

    // Filter users based on selected filters
    const filteredUsers = usersData.filter((user) => {
      const userTypeMatch =
        !filters.userType ||
        filters.userType === "All" ||
        user.user_type === filters.userType;

      const statusMatch = !filters.status || filters.status === "All";

      return userTypeMatch && statusMatch;
    });

    const formatDate = (dateString) => {
      if (!dateString) return "Never";
      try {
        const date = new Date(dateString);
        return date.toLocaleString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch {
        return dateString;
      }
    };

    const formatAmount = (amount) => {
      if (!amount || amount === 0) return "0";
      return amount.toLocaleString();
    };

    return (
      <div className="space-y-6">
        {/* Platform Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
                <FiUsers size={24} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-800">
              {platformSummary.total_founders || 0}
            </h3>
            <p className="text-gray-600 text-sm font-medium">Total Founders</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
                <FiUsers size={24} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-800">
              {platformSummary.total_investors || 0}
            </h3>
            <p className="text-gray-600 text-sm font-medium">Total Investors</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
                <FiFolder size={24} />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-800">
              {platformSummary.total_projects || 0}
            </h3>
            <p className="text-gray-600 text-sm font-medium">Total Projects</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
                <AedIcon className="w-6 h-6" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-1">
              <AedIcon className="w-5 h-5" />
              {formatAmount(platformSummary.total_raised_amount || 0)}
            </h3>
            <p className="text-gray-600 text-sm font-medium">
              Total Raised Amount
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center">
                <FiUsers className="mr-3 text-yellow-600" />
                Users Management
              </h2>
              <p className="text-gray-600 mt-2 text-sm md:text-base">
                View and manage all users, their projects, status, transactions,
                login dates, etc.
              </p>
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-gray-50 rounded-lg p-4 md:p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiFilter className="mr-2" />
                Filter Users
              </h3>
        
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User Type:
                </label>
                <select
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  value={filters.userType}
                  onChange={(e) =>
                    setFilters({ ...filters, userType: e.target.value })
                  }
                >
                  <option value="">All</option>
                  <option value="Founder">Founder</option>
                  <option value="Investor">Investor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status:
                </label>
                <select
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({ ...filters, status: e.target.value })
                  }
                >
                  <option value="">All</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    /* Filter logic already applied via filteredUsers */
                  }}
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-white p-3 rounded-lg font-medium transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>

          {loadingUsers ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <FiUsers className="mx-auto text-gray-400 text-5xl mb-4" />
              <p className="text-gray-600">No users found</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full table-auto">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User Type
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        KYC Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Projects
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Investment
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Transactions
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Login
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredUsers.map((user, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-4 text-sm text-gray-900">
                          {user.email}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            {user.user_type}
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              user.kyc_status === "approved"
                                ? "bg-green-100 text-green-800"
                                : user.kyc_status === "submitted"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {user.kyc_status || "Not Submitted"}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900 text-center">
                          {user.total_projects || 0}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900">
                          <span className="inline-flex items-center gap-1">
                            <AedIcon className="w-3 h-3" />
                            {formatAmount(user.total_investment_amount || 0)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900 text-center">
                          {user.transactions?.length || 0}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-900 whitespace-nowrap">
                          {formatDate(user.last_login)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            Active
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex gap-2">
                            <button className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-lg transition-colors">
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4">
                {filteredUsers.map((user, index) => (
                  <div
                    key={index}
                    className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 text-sm break-all">
                          {user.email}
                        </p>
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 mt-2">
                          {user.user_type}
                        </span>
                      </div>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 ml-2">
                        Active
                      </span>
                    </div>

                    <div className="space-y-2 mb-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">KYC Status:</span>
                        <span
                          className={`font-medium px-2 py-0.5 rounded text-xs ${
                            user.kyc_status === "approved"
                              ? "bg-green-100 text-green-800"
                              : user.kyc_status === "submitted"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {user.kyc_status || "Not Submitted"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Projects:</span>
                        <span className="font-medium">
                          {user.total_projects || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Investment:</span>
                        <span className="font-medium flex items-center gap-1">
                          <AedIcon className="w-3 h-3" />
                          {formatAmount(user.total_investment_amount || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Transactions:</span>
                        <span className="font-medium">
                          {user.transactions?.length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Login:</span>
                        <span className="font-medium text-xs">
                          {formatDate(user.last_login)}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-gray-100">
                      <button className="flex-1 text-yellow-600 hover:text-yellow-900 bg-yellow-50 hover:bg-yellow-100 px-3 py-2 rounded-lg transition-colors text-sm font-medium">
                        View
                      </button>
                      <button className="flex-1 text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg transition-colors text-sm font-medium">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };
  const DocumentsManagement = () => {
    const [agreements, setAgreements] = useState({
      project_id: "",
      email: "",
      court_agreement_founder: null,
      court_agreement_investor: null,
      founder_agreement: null,
      investment_agreement: null,
    });
    const [legal, setLegal] = useState({
      project_id: "",
      moa: null,
      trade_license: null,
    });
    const [submitting, setSubmitting] = useState({
      agreements: false,
      legal: false,
    });
    const [projectInvestors, setProjectInvestors] = useState([]);
    const [fileErrors, setFileErrors] = useState({});
    const [fileKeys, setFileKeys] = useState({});

    const formatBytes = (bytes) => {
      if (!bytes && bytes !== 0) return "";
      const units = ["B", "KB", "MB", "GB"];
      let i = 0;
      let n = bytes;
      while (n >= 1024 && i < units.length - 1) {
        n /= 1024;
        i++;
      }
      return `${n.toFixed(n < 10 ? 1 : 0)} ${units[i]}`;
    };

    const clearFile = (setter, field) => {
      setter((p) => ({ ...p, [field]: null }));
      setFileErrors((prev) => ({ ...prev, [field]: "" }));
      setFileKeys((k) => ({ ...k, [field]: (k[field] || 0) + 1 }));
    };

    const onSelectFile = (setter, field) => (e) => {
      const f = e.target.files && e.target.files[0] ? e.target.files[0] : null;
      const MAX_BYTES = 15 * 1024 * 1024; // 15 MB
      if (f && f.size > MAX_BYTES) {
        setFileErrors((prev) => ({
          ...prev,
          [field]: "File too large. Maximum allowed size is 15 MB.",
        }));
        // reset chosen file
        try {
          e.target.value = "";
        } catch {}
        setter((p) => ({ ...p, [field]: null }));
        return;
      }
      setFileErrors((prev) => ({ ...prev, [field]: "" }));
      setter((p) => ({ ...p, [field]: f }));
    };

    useEffect(() => {
      if (!agreements.project_id || !adminProjectsData) {
        setProjectInvestors([]);
        return;
      }
      const project = adminProjectsData.find(
        (p) => (p.project_id || p.id) === agreements.project_id
      );
      const inv = (project && project.investors) || [];
      // Deduplicate by email
      const seen = new Set();
      const unique = [];
      inv.forEach((i) => {
        const email = i.email || i.investor_email || "";
        if (!email || seen.has(email)) return;
        seen.add(email);
        unique.push({
          email,
          name: i.full_name || i.name || email,
        });
      });
      setProjectInvestors(unique);
      // If currently selected email no longer belongs to this project, reset to "all"
      if (
        agreements.email &&
        !unique.some((u) => u.email === agreements.email)
      ) {
        setAgreements((p) => ({ ...p, email: "" }));
      }
    }, [agreements.project_id, adminProjectsData]);

    const submitAgreements = async () => {
      if (!agreements.project_id) return alert("Select project");
      if (!agreements.email) return alert("Select investor email");
      try {
        setSubmitting((p) => ({ ...p, agreements: true }));
        const payload = new FormData();
        payload.append("project_id", agreements.project_id);
        payload.append("email", agreements.email);
        if (agreements.court_agreement_founder)
          payload.append(
            "court_agreement_founder",
            agreements.court_agreement_founder
          );
        if (agreements.court_agreement_investor)
          payload.append(
            "court_agreement_investor",
            agreements.court_agreement_investor
          );
        if (agreements.founder_agreement)
          payload.append("founder_agreement", agreements.founder_agreement);
        if (agreements.investment_agreement)
          payload.append(
            "investment_agreement",
            agreements.investment_agreement
          );
        const res = await AuthApiService.adminUploadAgreements(payload);
        if (res?.status === false) throw new Error(res.message || "Failed");
        alert(res?.message || "Agreements uploaded successfully");
        setAgreements({
          project_id: agreements.project_id,
          email: "",
          court_agreement_founder: null,
          court_agreement_investor: null,
          founder_agreement: null,
          investment_agreement: null,
        });
      } catch (e) {
        alert(e.message || "Upload failed");
      } finally {
        setSubmitting((p) => ({ ...p, agreements: false }));
      }
    };

    const submitLegal = async () => {
      if (!legal.project_id) return alert("Select project");
      try {
        setSubmitting((p) => ({ ...p, legal: true }));
        const payload = new FormData();
        payload.append("project_id", legal.project_id);
        if (legal.moa) payload.append("moa", legal.moa);
        if (legal.trade_license)
          payload.append("trade_license", legal.trade_license);
        const res = await AuthApiService.adminUploadLegalDocuments(payload);
        if (res?.status === false) throw new Error(res.message || "Failed");
        alert(res?.message || "Legal documents uploaded successfully");
        setLegal({
          project_id: legal.project_id,
          moa: null,
          trade_license: null,
        });
      } catch (e) {
        alert(e.message || "Upload failed");
      } finally {
        setSubmitting((p) => ({ ...p, legal: false }));
      }
    };

    const projectOptions = adminProjectsData || [];

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FiFileText className="mr-3 text-yellow-600" /> Upload Agreements
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project
              </label>
              <select
                value={agreements.project_id}
                onChange={(e) =>
                  setAgreements((p) => ({ ...p, project_id: e.target.value }))
                }
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">Select project</option>
                {projectOptions.map((p) => (
                  <option
                    key={p.project_id || p.id}
                    value={p.project_id || p.id}
                  >
                    {p.title || p.project_title || p.name || p.project_id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Investor Email <span className="text-red-600">*</span>
              </label>
              <select
                value={agreements.email}
                onChange={(e) =>
                  setAgreements((p) => ({ ...p, email: e.target.value }))
                }
                className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                disabled={!agreements.project_id}
              >
                <option value="" disabled>
                  {agreements.project_id
                    ? "Select investor email"
                    : "Select a project first"}
                </option>
                {projectInvestors.map((inv) => (
                  <option key={inv.email} value={inv.email}>
                    {inv.name} ({inv.email})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FiFileText className="text-gray-500" /> Court Agreement
                (Founder)
              </label>
              <input
                key={fileKeys.court_agreement_founder || 0}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={onSelectFile(
                  setAgreements,
                  "court_agreement_founder"
                )}
                className="w-full p-3 border border-yellow-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 file:mr-3 file:rounded-md file:border-0 file:bg-yellow-600 file:text-white file:px-4 file:py-2 hover:file:bg-yellow-700"
              />
              {fileErrors.court_agreement_founder ? (
                <p className="text-xs text-red-600 mt-1">
                  {fileErrors.court_agreement_founder}
                </p>
              ) : null}
              {agreements.court_agreement_founder && (
                <div className="mt-2 flex items-center justify-between text-xs bg-gray-50 border border-gray-200 rounded-md p-2">
                  <span className="text-gray-700 truncate">
                    {agreements.court_agreement_founder.name} •{" "}
                    {formatBytes(agreements.court_agreement_founder.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      clearFile(setAgreements, "court_agreement_founder")
                    }
                    className="text-red-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-1">
                Accepted: PDF/JPG/PNG • Max 15 MB
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FiFileText className="text-gray-500" /> Court Agreement
                (Investor)
              </label>
              <input
                key={fileKeys.court_agreement_investor || 0}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={onSelectFile(
                  setAgreements,
                  "court_agreement_investor"
                )}
                className="w-full p-3 border border-yellow-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 file:mr-3 file:rounded-md file:border-0 file:bg-yellow-600 file:text-white file:px-4 file:py-2 hover:file:bg-yellow-700"
              />
              {fileErrors.court_agreement_investor ? (
                <p className="text-xs text-red-600 mt-1">
                  {fileErrors.court_agreement_investor}
                </p>
              ) : null}
              {agreements.court_agreement_investor && (
                <div className="mt-2 flex items-center justify-between text-xs bg-gray-50 border border-gray-200 rounded-md p-2">
                  <span className="text-gray-700 truncate">
                    {agreements.court_agreement_investor.name} •{" "}
                    {formatBytes(agreements.court_agreement_investor.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      clearFile(setAgreements, "court_agreement_investor")
                    }
                    className="text-red-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-1">
                Accepted: PDF/JPG/PNG • Max 15 MB
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FiFileText className="text-gray-500" /> Founder Agreement
              </label>
              <input
                key={fileKeys.founder_agreement || 0}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={onSelectFile(setAgreements, "founder_agreement")}
                className="w-full p-3 border border-yellow-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 file:mr-3 file:rounded-md file:border-0 file:bg-yellow-600 file:text-white file:px-4 file:py-2 hover:file:bg-yellow-700"
              />
              {fileErrors.founder_agreement ? (
                <p className="text-xs text-red-600 mt-1">
                  {fileErrors.founder_agreement}
                </p>
              ) : null}
              {agreements.founder_agreement && (
                <div className="mt-2 flex items-center justify-between text-xs bg-gray-50 border border-gray-200 rounded-md p-2">
                  <span className="text-gray-700 truncate">
                    {agreements.founder_agreement.name} •{" "}
                    {formatBytes(agreements.founder_agreement.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      clearFile(setAgreements, "founder_agreement")
                    }
                    className="text-red-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-1">
                Accepted: PDF/JPG/PNG • Max 15 MB
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FiFileText className="text-gray-500" /> Investment Agreement
              </label>
              <input
                key={fileKeys.investment_agreement || 0}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={onSelectFile(setAgreements, "investment_agreement")}
                className="w-full p-3 border border-yellow-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 file:mr-3 file:rounded-md file:border-0 file:bg-yellow-600 file:text-white file:px-4 file:py-2 hover:file:bg-yellow-700"
              />
              {fileErrors.investment_agreement ? (
                <p className="text-xs text-red-600 mt-1">
                  {fileErrors.investment_agreement}
                </p>
              ) : null}
              {agreements.investment_agreement && (
                <div className="mt-2 flex items-center justify-between text-xs bg-gray-50 border border-gray-200 rounded-md p-2">
                  <span className="text-gray-700 truncate">
                    {agreements.investment_agreement.name} •{" "}
                    {formatBytes(agreements.investment_agreement.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      clearFile(setAgreements, "investment_agreement")
                    }
                    className="text-red-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-1">
                Accepted: PDF/JPG/PNG • Max 15 MB
              </p>
            </div>
          </div>
          <div className="mt-6">
            <button
              onClick={submitAgreements}
              disabled={
                submitting.agreements ||
                !agreements.project_id ||
                !agreements.email
              }
              className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg"
            >
              {submitting.agreements ? "Uploading..." : "Upload Agreements"}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FiFileText className="mr-3 text-yellow-600" /> Upload Legal
              Documents
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project
              </label>
              <select
                value={legal.project_id}
                onChange={(e) =>
                  setLegal((p) => ({ ...p, project_id: e.target.value }))
                }
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">Select project</option>
                {projectOptions.map((p) => (
                  <option
                    key={p.project_id || p.id}
                    value={p.project_id || p.id}
                  >
                    {p.title || p.project_title || p.name || p.project_id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FiFileText className="text-gray-500" /> MOA
              </label>
              <input
                key={fileKeys.moa || 0}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={onSelectFile(setLegal, "moa")}
                className="w-full p-3 border border-yellow-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 file:mr-3 file:rounded-md file:border-0 file:bg-yellow-600 file:text-white file:px-4 file:py-2 hover:file:bg-yellow-700"
              />
              {fileErrors.moa ? (
                <p className="text-xs text-red-600 mt-1">{fileErrors.moa}</p>
              ) : null}
              {legal.moa && (
                <div className="mt-2 flex items-center justify-between text-xs bg-gray-50 border border-gray-200 rounded-md p-2">
                  <span className="text-gray-700 truncate">
                    {legal.moa.name} • {formatBytes(legal.moa.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => clearFile(setLegal, "moa")}
                    className="text-red-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-1">
                Accepted: PDF/JPG/PNG • Max 15 MB
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <FiFileText className="text-gray-500" /> Trade License
              </label>
              <input
                key={fileKeys.trade_license || 0}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={onSelectFile(setLegal, "trade_license")}
                className="w-full p-3 border border-yellow-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 file:mr-3 file:rounded-md file:border-0 file:bg-yellow-600 file:text-white file:px-4 file:py-2 hover:file:bg-yellow-700"
              />
              {fileErrors.trade_license ? (
                <p className="text-xs text-red-600 mt-1">
                  {fileErrors.trade_license}
                </p>
              ) : null}
              {legal.trade_license && (
                <div className="mt-2 flex items-center justify-between text-xs bg-gray-50 border border-gray-200 rounded-md p-2">
                  <span className="text-gray-700 truncate">
                    {legal.trade_license.name} •{" "}
                    {formatBytes(legal.trade_license.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => clearFile(setLegal, "trade_license")}
                    className="text-red-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
              <p className="text-[11px] text-gray-500 mt-1">
                Accepted: PDF/JPG/PNG • Max 15 MB
              </p>
            </div>
          </div>
          <div className="mt-6">
            <button
              onClick={submitLegal}
              disabled={submitting.legal || !legal.project_id}
              className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg"
            >
              {submitting.legal ? "Uploading..." : "Upload Legal Documents"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ✅ COMPLETE FIX - ProjectsManagement Component with Internal State Management

  const ProjectsManagement = () => {
    const [investmentLimits, setInvestmentLimits] = React.useState({});
    const [loadingLimits, setLoadingLimits] = React.useState({});
    const [initialLoadDone, setInitialLoadDone] = React.useState(false);
    const [selectedProjectForLimit, setSelectedProjectForLimit] =
      React.useState(null);
    const [showLimitModal, setShowLimitModal] = React.useState(false);
    const [limitFormData, setLimitFormData] = React.useState({
      min_amount: "",
      max_amount: "",
    });

    const handleMinAmountChange = React.useCallback((e) => {
      const value = e.target.value;
      if (value === "" || /^\d*\.?\d*$/.test(value)) {
        setLimitFormData((prev) => ({ ...prev, min_amount: value }));
      }
    }, []);

    const handleMaxAmountChange = React.useCallback((e) => {
      const value = e.target.value;
      if (value === "" || /^\d*\.?\d*$/.test(value)) {
        setLimitFormData((prev) => ({ ...prev, max_amount: value }));
      }
    }, []);

    React.useEffect(() => {
      const fetchInvestmentLimits = async () => {
        if (adminProjectsData.length === 0 || initialLoadDone) return;

        const limits = {};
        const loading = {};

        for (const project of adminProjectsData) {
          try {
            loading[project.project_id] = true;
            setLoadingLimits({ ...loading });

            const limitData = await AuthApiService.getInvestmentLimit(
              project.project_id
            );

            if (limitData && limitData.limits_set === true) {
              limits[project.project_id] = {
                min_amount: limitData.min_amount || 0,
                max_amount: limitData.max_amount || 0,
                limits_set: true,
                message: limitData.message || "",
              };
            } else {
              limits[project.project_id] = {
                min_amount: null,
                max_amount: null,
                limits_set: false,
                message:
                  limitData?.message ||
                  "Investment limit not set for this project",
              };
            }
          } catch (error) {
            console.error(
              `Failed to fetch limit for project ${project.project_id}:`,
              error
            );
            limits[project.project_id] = {
              min_amount: null,
              max_amount: null,
              limits_set: false,
              message: "Failed to load limit",
            };
          } finally {
            loading[project.project_id] = false;
          }
        }

        setInvestmentLimits(limits);
        setLoadingLimits(loading);
        setInitialLoadDone(true);
      };

      fetchInvestmentLimits();
    }, []);

    const handleUpdateLimit = React.useCallback(
      (project) => {
        setSelectedProjectForLimit(project);

        const existingLimits = investmentLimits[project.project_id];
        if (existingLimits && existingLimits.limits_set) {
          setLimitFormData({
            min_amount: existingLimits.min_amount?.toString() || "",
            max_amount: existingLimits.max_amount?.toString() || "",
          });
        } else {
          setLimitFormData({ min_amount: "", max_amount: "" });
        }

        setShowLimitModal(true);
      },
      [investmentLimits]
    );

    const handleLimitSubmit = React.useCallback(
      async (e) => {
        e.preventDefault();

        if (!selectedProjectForLimit) return;

        try {
          const result = await AuthApiService.updateInvestmentLimit({
            project_id: selectedProjectForLimit.project_id,
            min_amount: parseFloat(limitFormData.min_amount),
            max_amount: parseFloat(limitFormData.max_amount),
          });

          if (result.status) {
            alert("Investment limit updated successfully!");

            setInvestmentLimits((prev) => ({
              ...prev,
              [selectedProjectForLimit.project_id]: {
                min_amount: parseFloat(limitFormData.min_amount),
                max_amount: parseFloat(limitFormData.max_amount),
                limits_set: true,
                message: result.message || "",
              },
            }));

            setShowLimitModal(false);
            setLimitFormData({ min_amount: "", max_amount: "" });
            setSelectedProjectForLimit(null);
          } else {
            alert(result.message || "Failed to update investment limit");
          }
        } catch (error) {
          console.error("Failed to update investment limit:", error);
          alert(
            error.message ||
              "Failed to update investment limit. Please try again."
          );
        }
      },
      [selectedProjectForLimit, limitFormData]
    );

    const formatAmount = React.useCallback((amount) => {
      if (!amount) return "N/A";
      const numAmount =
        typeof amount === "string"
          ? parseFloat(amount.replace(/,/g, ""))
          : amount;
      return isNaN(numAmount) ? amount : numAmount.toLocaleString();
    }, []);

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center">
                <FiFolder className="mr-3 text-yellow-600" />
                Projects Management
              </h2>
            </div>
          </div>

          {loadingProjects ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading projects...</p>
            </div>
          ) : adminProjectsData.length === 0 ? (
            <div className="text-center py-12">
              <FiFolder className="mx-auto text-gray-400 text-5xl mb-4" />
              <p className="text-gray-600">No projects found</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto mb-8">
                <table className="w-full table-auto">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Title
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stage
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fund Raising
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Min Investment
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Max Investment
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Investors
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {adminProjectsData.map((project) => (
                      <tr key={project.project_id} className="hover:bg-gray-50">
                        <td className="px-4 py-4 text-sm text-gray-900">
                          <div className="font-medium">
                            {project.title || "Untitled"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {project.subtitle || ""}
                          </div>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            {project.stage_of_project || "N/A"}
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="inline-flex items-center gap-1">
                            AED {formatAmount(project.fund_raising_amount)}
                          </span>
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                          {loadingLimits[project.project_id] ? (
                            <span className="text-gray-400">Loading...</span>
                          ) : investmentLimits[project.project_id]
                              ?.limits_set ? (
                            <span className="inline-flex items-center gap-1 font-medium text-green-700">
                              AED{" "}
                              {formatAmount(
                                investmentLimits[project.project_id]
                                  ?.min_amount || 0
                              )}
                            </span>
                          ) : (
                            <span className="text-gray-500 text-xs italic">
                              Not Set
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                          {loadingLimits[project.project_id] ? (
                            <span className="text-gray-400">Loading...</span>
                          ) : investmentLimits[project.project_id]
                              ?.limits_set ? (
                            <span className="inline-flex items-center gap-1 font-medium text-red-700">
                              AED{" "}
                              {formatAmount(
                                investmentLimits[project.project_id]
                                  ?.max_amount || 0
                              )}
                            </span>
                          ) : (
                            <span className="text-gray-500 text-xs italic">
                              Not Set
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                          {project.investors?.length || 0}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                handleViewProject(project.project_id)
                              }
                              className="text-yellow-600 hover:text-yellow-900 bg-yellow-50 hover:bg-yellow-100 px-3 py-1 rounded-lg transition-colors"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleUpdateLimit(project)}
                              className="text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
                            >
                              <FiDollarSign size={14} />
                              {investmentLimits[project.project_id]?.limits_set
                                ? "Update"
                                : "Set"}{" "}
                              Limit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4 mb-8">
                {adminProjectsData.map((project) => (
                  <div
                    key={project.project_id}
                    className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                          {project.title || "Untitled"}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {project.subtitle || ""}
                        </p>
                      </div>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 ml-2">
                        {project.stage_of_project || "N/A"}
                      </span>
                    </div>

                    <div className="space-y-2 mb-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Fund Raising:</span>
                        <span className="font-medium flex items-center gap-1">
                          AED {formatAmount(project.fund_raising_amount)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Min Investment:</span>
                        {loadingLimits[project.project_id] ? (
                          <span className="text-gray-400">Loading...</span>
                        ) : investmentLimits[project.project_id]?.limits_set ? (
                          <span className="font-medium flex items-center gap-1 text-green-700">
                            AED{" "}
                            {formatAmount(
                              investmentLimits[project.project_id]
                                ?.min_amount || 0
                            )}
                          </span>
                        ) : (
                          <span className="text-gray-500 text-xs italic">
                            Not Set
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Max Investment:</span>
                        {loadingLimits[project.project_id] ? (
                          <span className="text-gray-400">Loading...</span>
                        ) : investmentLimits[project.project_id]?.limits_set ? (
                          <span className="font-medium flex items-center gap-1 text-red-700">
                            AED{" "}
                            {formatAmount(
                              investmentLimits[project.project_id]
                                ?.max_amount || 0
                            )}
                          </span>
                        ) : (
                          <span className="text-gray-500 text-xs italic">
                            Not Set
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Investors:</span>
                        <span className="font-medium">
                          {project.investors?.length || 0}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => handleViewProject(project.project_id)}
                        className="flex-1 text-yellow-600 hover:text-yellow-900 bg-yellow-50 hover:bg-yellow-100 px-3 py-2 rounded-lg transition-colors text-sm font-medium"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleUpdateLimit(project)}
                        className="flex-1 text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors flex items-center justify-center gap-1 text-sm font-medium"
                      >
                        <FiDollarSign size={14} />
                        {investmentLimits[project.project_id]?.limits_set
                          ? "Update"
                          : "Set"}{" "}
                        Limit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ✅ MODAL - Using memoized callbacks */}
        {showLimitModal && selectedProjectForLimit && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 max-w-md w-full">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                {investmentLimits[selectedProjectForLimit.project_id]
                  ?.limits_set
                  ? "Update Investment Limits"
                  : "Set Investment Limits"}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Project:{" "}
                <span className="font-semibold">
                  {selectedProjectForLimit.title}
                </span>
              </p>

              {investmentLimits[selectedProjectForLimit.project_id]
                ?.limits_set && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <p className="text-xs text-blue-800 font-medium mb-2">
                    Current Limits:
                  </p>
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-700">
                      Min: AED{" "}
                      {formatAmount(
                        investmentLimits[selectedProjectForLimit.project_id]
                          ?.min_amount
                      )}
                    </span>
                    <span className="text-blue-700">
                      Max: AED{" "}
                      {formatAmount(
                        investmentLimits[selectedProjectForLimit.project_id]
                          ?.max_amount
                      )}
                    </span>
                  </div>
                </div>
              )}

              <form onSubmit={handleLimitSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Amount (AED):
                  </label>
                  <input
                    type="text"
                    required
                    value={limitFormData.min_amount}
                    onChange={handleMinAmountChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Enter minimum amount"
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Amount (AED):
                  </label>
                  <input
                    type="text"
                    required
                    value={limitFormData.max_amount}
                    onChange={handleMaxAmountChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="Enter maximum amount"
                    autoComplete="off"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLimitModal(false);
                      setLimitFormData({ min_amount: "", max_amount: "" });
                      setSelectedProjectForLimit(null);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    Update Limits
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  };
  const ExitManagement = () => {
  const [pendingExits, setPendingExits] = useState([]);
  const [loadingExits, setLoadingExits] = useState(false);
  const [actionLoading, setActionLoading] = useState({});
  const [searchEmail, setSearchEmail] = useState('');
  const [selectedProject, setSelectedProject] = useState('');

  // Fetch pending exits (you can implement this later)
  const fetchPendingExits = useCallback(async () => {
    setLoadingExits(true);
    try {
      // You can implement this to fetch actual pending exits
      // For now, we'll keep it empty
      setPendingExits([]);
    } catch (error) {
      console.error('Error fetching exits:', error);
      setPendingExits([]);
    } finally {
      setLoadingExits(false);
    }
  }, []);

  useEffect(() => {
    if (activeSection === 'exit-management') {
      fetchPendingExits();
    }
  }, [activeSection, fetchPendingExits]);

  const handleApproveReject = async (approved, email, projectId) => {
    try {
      const loadingKey = `${email}-${projectId}`;
      setActionLoading(prev => ({ ...prev, [loadingKey]: true }));

      const approvalData = {
        approved: approved,
        email: email,
        project_id: projectId
      };

      const result = await AuthApiService.approveOrRejectExit(approvalData);

      if (result.status) {
        alert(`Exit request ${approved ? 'approved' : 'rejected'} successfully!`);
        await fetchPendingExits();
      } else {
        alert(result.message || `Failed to ${approved ? 'approve' : 'reject'} exit request`);
      }
    } catch (error) {
      console.error(`Failed to ${approved ? 'approve' : 'reject'} exit:`, error);
      alert(error.message || `Failed to ${approved ? 'approve' : 'reject'} exit request`);
    } finally {
      const loadingKey = `${email}-${projectId}`;
      setActionLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  // Manual exit request form state - NO PROJECT ID FIELD
  const [manualRequest, setManualRequest] = useState({
    email: '',
    // Project ID is handled separately and not exposed to user
  });

  // Fetch projects for the dropdown (optional - if you want to show project names instead of IDs)
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoadingProjects(true);
      try {
        const data = await AuthApiService.getAllProjects();
        if (data.status && data.projects) {
          setProjects(data.projects);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, []);

  const handleManualApproveReject = async (approved) => {
    if (!manualRequest.email || !selectedProject) {
      alert('Please enter email and select a project');
      return;
    }

    await handleApproveReject(approved, manualRequest.email, selectedProject);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <FiLogOut className="mr-3 text-yellow-600" />
            Exit Management
          </h2>
          <button 
            onClick={fetchPendingExits} 
            className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            Refresh
          </button>
        </div>

        {/* Manual Approval Section */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Manual Exit Approval</h3>
          <p className="text-sm text-gray-600 mb-4">
            Use this section to approve or reject exit requests. Select the project from the dropdown.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Investor Email *
              </label>
              <input
                type="email"
                value={manualRequest.email}
                onChange={(e) => setManualRequest(prev => ({ ...prev, email: e.target.value }))}
                placeholder="investor@example.com"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project *
              </label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              >
                <option value="">Select a project</option>
                {loadingProjects ? (
                  <option disabled>Loading projects...</option>
                ) : (
                  projects.map((project) => (
                    <option key={project.project_id} value={project.project_id}>
                      {project.title} {project.subtitle ? `- ${project.subtitle}` : ''}
                    </option>
                  ))
                )}
              </select>
              {projects.length === 0 && !loadingProjects && (
                <p className="text-sm text-gray-500 mt-1">No projects available</p>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleManualApproveReject(true)}
              disabled={!manualRequest.email || !selectedProject}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-medium transition-colors"
            >
              Approve Exit
            </button>
            <button
              onClick={() => handleManualApproveReject(false)}
              disabled={!manualRequest.email || !selectedProject}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-medium transition-colors"
            >
              Reject Exit
            </button>
          </div>
        </div>

        {/* Pending Exits List (Optional - if you implement fetching actual pending exits) */}
        {pendingExits.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Pending Exit Requests</h3>
            <div className="space-y-4">
              {pendingExits.map((exit, index) => (
                <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">{exit.email}</p>
                      <p className="text-sm text-gray-600">
                        Project: {exit.project_title || `Project ${exit.project_id}`}
                      </p>
                      <p className="text-xs text-gray-500">
                        Requested: {new Date(exit.requested_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveReject(true, exit.email, exit.project_id)}
                        disabled={actionLoading[`${exit.email}-${exit.project_id}`]}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-medium"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleApproveReject(false, exit.email, exit.project_id)}
                        disabled={actionLoading[`${exit.email}-${exit.project_id}`]}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-medium"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ExitManagement = () => {
  const [pendingExits, setPendingExits] = useState([]);
  const [loadingExits, setLoadingExits] = useState(false);
  const [actionLoading, setActionLoading] = useState({});
  const [searchEmail, setSearchEmail] = useState('');
  const [selectedProject, setSelectedProject] = useState('');

  // Fetch pending exits (you can implement this later)
  const fetchPendingExits = useCallback(async () => {
    setLoadingExits(true);
    try {
      // You can implement this to fetch actual pending exits
      // For now, we'll keep it empty
      setPendingExits([]);
    } catch (error) {
      console.error('Error fetching exits:', error);
      setPendingExits([]);
    } finally {
      setLoadingExits(false);
    }
  }, []);

  useEffect(() => {
    if (activeSection === 'exit-management') {
      fetchPendingExits();
    }
  }, [activeSection, fetchPendingExits]);

  const handleApproveReject = async (approved, email, projectId) => {
    try {
      const loadingKey = `${email}-${projectId}`;
      setActionLoading(prev => ({ ...prev, [loadingKey]: true }));

      const approvalData = {
        approved: approved,
        email: email,
        project_id: projectId
      };

      const result = await AuthApiService.approveOrRejectExit(approvalData);

      if (result.status) {
        alert(`Exit request ${approved ? 'approved' : 'rejected'} successfully!`);
        await fetchPendingExits();
      } else {
        alert(result.message || `Failed to ${approved ? 'approve' : 'reject'} exit request`);
      }
    } catch (error) {
      console.error(`Failed to ${approved ? 'approve' : 'reject'} exit:`, error);
      alert(error.message || `Failed to ${approved ? 'approve' : 'reject'} exit request`);
    } finally {
      const loadingKey = `${email}-${projectId}`;
      setActionLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  };

  // Manual exit request form state - NO PROJECT ID FIELD
  const [manualRequest, setManualRequest] = useState({
    email: '',
    // Project ID is handled separately and not exposed to user
  });

  // Fetch projects for the dropdown (optional - if you want to show project names instead of IDs)
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoadingProjects(true);
      try {
        const data = await AuthApiService.getAllProjects();
        if (data.status && data.projects) {
          setProjects(data.projects);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, []);

  const handleManualApproveReject = async (approved) => {
    if (!manualRequest.email || !selectedProject) {
      alert('Please enter email and select a project');
      return;
    }

    await handleApproveReject(approved, manualRequest.email, selectedProject);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <FiLogOut className="mr-3 text-yellow-600" />
            Exit Management
          </h2>
          <button 
            onClick={fetchPendingExits} 
            className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            Refresh
          </button>
        </div>

        {/* Manual Approval Section */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Manual Exit Approval</h3>
          <p className="text-sm text-gray-600 mb-4">
            Use this section to approve or reject exit requests. Select the project from the dropdown.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Investor Email *
              </label>
              <input
                type="email"
                value={manualRequest.email}
                onChange={(e) => setManualRequest(prev => ({ ...prev, email: e.target.value }))}
                placeholder="investor@example.com"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project *
              </label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              >
                <option value="">Select a project</option>
                {loadingProjects ? (
                  <option disabled>Loading projects...</option>
                ) : (
                  projects.map((project) => (
                    <option key={project.project_id} value={project.project_id}>
                      {project.title} {project.subtitle ? `- ${project.subtitle}` : ''}
                    </option>
                  ))
                )}
              </select>
              {projects.length === 0 && !loadingProjects && (
                <p className="text-sm text-gray-500 mt-1">No projects available</p>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleManualApproveReject(true)}
              disabled={!manualRequest.email || !selectedProject}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-medium transition-colors"
            >
              Approve Exit
            </button>
            <button
              onClick={() => handleManualApproveReject(false)}
              disabled={!manualRequest.email || !selectedProject}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-medium transition-colors"
            >
              Reject Exit
            </button>
          </div>
        </div>

        {/* Pending Exits List (Optional - if you implement fetching actual pending exits) */}
        {pendingExits.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Pending Exit Requests</h3>
            <div className="space-y-4">
              {pendingExits.map((exit, index) => (
                <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">{exit.email}</p>
                      <p className="text-sm text-gray-600">
                        Project: {exit.project_title || `Project ${exit.project_id}`}
                      </p>
                      <p className="text-xs text-gray-500">
                        Requested: {new Date(exit.requested_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveReject(true, exit.email, exit.project_id)}
                        disabled={actionLoading[`${exit.email}-${exit.project_id}`]}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-medium"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleApproveReject(false, exit.email, exit.project_id)}
                        disabled={actionLoading[`${exit.email}-${exit.project_id}`]}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-medium"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
const GalleryManagement = () => {
    const [uploading, setUploading] = useState(false);
    const [galleryData, setGalleryData] = useState({
      season: "",
      episode: "",
      event_name: "",
      images: [], // This will store file objects
    });

    const handleInputChange = (field, value) => {
      setGalleryData((prev) => ({
        ...prev,
        [field]: value,
      }));
    };

    const handleImageSelect = (event, index) => {
      const file = event.target.files[0]; // Get only the first file

      if (!file) return;

      // Validate file type
      const validTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!validTypes.includes(file.type)) {
        alert("Please select only image files (JPEG, PNG, GIF, WebP)");
        event.target.value = ""; // Reset input
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Please select files smaller than 5MB");
        event.target.value = ""; // Reset input
        return;
      }

      setGalleryData((prev) => {
        const newImages = [...prev.images];
        newImages[index] = file; // Replace the file at specific index
        return {
          ...prev,
          images: newImages,
        };
      });
    };

    const addImageField = () => {
      if (galleryData.images.length >= 5) {
        alert("Maximum 5 images allowed");
        return;
      }

      setGalleryData((prev) => ({
        ...prev,
        images: [...prev.images, null], // Add empty slot for new file
      }));
    };

    const removeImageField = (index) => {
      setGalleryData((prev) => ({
        ...prev,
        images: prev.images.filter((_, i) => i !== index),
      }));
    };
    const handleUpload = async () => {
      // Validation
      if (!galleryData.season.trim()) {
        alert("Please enter season");
        return;
      }
      if (!galleryData.episode.trim()) {
        alert("Please enter episode");
        return;
      }
      if (!galleryData.event_name.trim()) {
        alert("Please enter event name");
        return;
      }

      // Filter out null values and check if we have at least one image
      const validImages = galleryData.images.filter((img) => img !== null);
      if (validImages.length === 0) {
        alert("Please select at least one image");
        return;
      }

      try {
        setUploading(true);

        // ✅ FIX: Create the data object exactly as your API expects
        const uploadData = {
          season: galleryData.season,
          episode: galleryData.episode,
          event_name: galleryData.event_name,
          images: validImages, // This should be an array of File objects
        };

        console.log("📤 Sending to API:", {
          season: uploadData.season,
          episode: uploadData.episode,
          event_name: uploadData.event_name,
          images_count: uploadData.images.length,
          images: uploadData.images.map((img) => ({
            name: img.name,
            size: img.size,
            type: img.type,
            isFile: img instanceof File,
          })),
        });

        // ✅ FIX: Call the API with the object directly
        // The API method will handle FormData creation internally
        const response = await AuthApiService.uploadGalleryPhotos(uploadData);

        if (response.status === true) {
          alert("Gallery photos uploaded successfully!");
          // Reset form
          setGalleryData({
            season: "",
            episode: "",
            event_name: "",
            images: [],
          });
        } else {
          alert(response.message || "Upload failed");
        }
      } catch (error) {
        console.error("Upload failed:", error);
        alert("Upload failed: " + (error.message || "Please try again"));
      } finally {
        setUploading(false);
      }
    };

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                <FiImage className="mr-3 text-yellow-600" />
                Gallery Management
              </h2>
              <p className="text-gray-600 mt-2">
                Upload event photos by season and episode (Max 5 images per
                upload)
              </p>
            </div>
          </div>

          {/* Upload Form */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Upload New Photos
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Season *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="e.g., Season 1, Winter 2024"
                  value={galleryData.season}
                  onChange={(e) => handleInputChange("season", e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Episode *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="e.g., Episode 1, Launch Event"
                  value={galleryData.episode}
                  onChange={(e) => handleInputChange("episode", e.target.value)}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Name *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="e.g., Product Launch, Investor Meet"
                  value={galleryData.event_name}
                  onChange={(e) =>
                    handleInputChange("event_name", e.target.value)
                  }
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Images * (Max 5 images)
                </label>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  image files (JPEG, PNG, GIF, WebP) size upto 5MB
                </label>

                {/* Dynamic File Inputs */}
                <div className="space-y-3">
                  {galleryData.images.map((file, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.gif,.webp"
                        className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 cursor-pointer"
                        onChange={(e) => handleImageSelect(e, index)}
                        onClick={(e) => {
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeImageField(index)}
                        className="p-3 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove this image"
                      >
                        <FiX size={20} />
                      </button>
                    </div>
                  ))}

                  {/* Add More Button - Only show if less than 5 images */}
                  {galleryData.images.length < 5 && (
                    <button
                      type="button"
                      onClick={addImageField}
                      className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 transition-colors flex items-center justify-center gap-2 text-gray-600 hover:text-yellow-700"
                    >
                      <FiPlus size={20} />
                      Add Image Field
                    </button>
                  )}

                  {/* Image Count Info */}
                  <p className="text-sm text-gray-500 text-center">
                    {galleryData.images.filter((img) => img !== null).length} /
                    5 images selected
                  </p>
                </div>
              </div>
            </div>

          <button
            onClick={handleUpload}
            disabled={uploading || galleryData.images.filter(img => img !== null).length === 0}
            className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center w-full"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Uploading...
              </>
            ) : (
              <>
                <FiUpload className="mr-2" />
                Upload Photos ({galleryData.images.filter(img => img !== null).length})
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};


const ProfitManagement = () => {
  const [profitData, setProfitData] = useState({
    month: '',
    project_id: '',
    total_profit_from_founder: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  // Fetch projects for dropdown
  useEffect(() => {
    const fetchProjects = async () => {
      setLoadingProjects(true);
      try {
        const data = await AuthApiService.getAllProjects();
        if (data.status && data.projects) {
          setProjects(data.projects);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
        alert('Failed to load projects');
      } finally {
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, []);

  const handleInputChange = (field, value) => {
    setProfitData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!profitData.month.trim()) {
      alert('Please enter month');
      return;
    }
    if (!profitData.project_id) {
      alert('Please select a project');
      return;
    }
    if (!profitData.total_profit_from_founder || parseFloat(profitData.total_profit_from_founder) <= 0) {
      alert('Please enter a valid profit amount');
      return;
    }

    try {
      setSubmitting(true);
      const result = await AuthApiService.addProfitDetails(profitData);
      
      if (result.status) {
        alert('Profit details added successfully!');
        // Reset form
        setProfitData({
          month: '',
          project_id: '',
          total_profit_from_founder: ''
        });
      } else {
        alert(result.message || 'Failed to add profit details');
      }
    } catch (error) {
      console.error('Failed to add profit details:', error);
      alert(error.message || 'Failed to add profit details. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FiTrendingUp className="mr-3 text-yellow-600" />
              Profit Management
            </h2>
            <p className="text-gray-600 mt-2">
              Add profit details for projects (Admin only)
            </p>
          </div>
        </div>

        {/* Profit Form */}
        <div className="bg-gray-50 rounded-lg p-6 max-w-2xl">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Profit Details</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Month *
              </label>
              <input
                type="text"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                placeholder="Enter a Month"
                value={profitData.month}
                onChange={(e) => handleInputChange('month', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project *
              </label>
              <select
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                value={profitData.project_id}
                onChange={(e) => handleInputChange('project_id', e.target.value)}
              >
                <option value="">Select a project</option>
                {loadingProjects ? (
                  <option disabled>Loading projects...</option>
                ) : (
                  projects.map((project) => (
                    <option key={project.project_id} value={project.project_id}>
                      {project.title}
                    </option>
                  ))
                )}
              </select>
              {projects.length === 0 && !loadingProjects && (
                <p className="text-sm text-gray-500 mt-1">No projects available</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Profit from Founder  *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                placeholder="Enter profit amount"
                value={profitData.total_profit_from_founder}
                onChange={(e) => handleInputChange('total_profit_from_founder', e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center w-full"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Adding Profit Details...
                </>
              ) : (
                <>
                  <FiPlus className="mr-2" />
                  Add Profit Details
                </>
              )}
            </button>
          </form>
        </div>

       
      </div>
    </div>
  );
};


  // Dashboard Component
  const Dashboard = () => {
    const formatAmount = (amount) => {
      if (!amount || amount === 0) return "0";
      const numAmount =
        typeof amount === "string"
          ? parseFloat(amount.replace(/,/g, ""))
          : amount;
      return isNaN(numAmount) ? amount : numAmount.toLocaleString();
    };

    const calculateProgress = (raised, raising) => {
      const raisedNum =
        typeof raised === "string"
          ? parseFloat(raised.replace(/,/g, ""))
          : raised;
      const raisingNum =
        typeof raising === "string"
          ? parseFloat(raising.replace(/,/g, ""))
          : raising;

      if (!raisingNum || raisingNum === 0) return 0;

      const progress = (raisedNum / raisingNum) * 100;
      return Math.min(Math.round(progress), 100); // Cap at 100%
    };

    return (
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Welcome back, Admin! 👋
          </h1>
          <p className="text-gray-600">
            Here's what's happening with your platform today.
          </p>
        </div>

        {loadingDashboard ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard data...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {dashboardStats.map((stat, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
                      {stat.icon}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-1">
                    {stat.title === "Total Amount Raised" ? (
                      <span className="inline-flex items-center gap-1">
                        <AedIcon className="w-5 h-5" />
                        {formatAmount(stat.value)}
                      </span>
                    ) : (
                      stat.value
                    )}
                  </h3>
                  <p className="text-gray-600 text-sm font-medium">
                    {stat.title}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">{stat.subtitle}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Project Stages Table */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Project Stages
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Stage
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Count
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {projectStages.map((stage, index) => {
                        return (
                          <tr key={index}>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {stage.stage}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {stage.count}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Recent Activity
                </h3>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div
                      key={index}
                      className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">
                          {activity.action}
                        </p>
                        <p className="text-sm text-gray-600">
                          {activity.details}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Projects Section */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">
                  Active Projects
                </h2>
              </div>

              {activeProjects.length === 0 ? (
                <div className="text-center py-12">
                  <FiFolder className="mx-auto text-gray-400 text-5xl mb-4" />
                  <p className="text-gray-600">No active projects found</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {activeProjects.slice(0, 3).map((project) => {
                    const raised =
                      project.status_data?.total_amount_raised || 0;
                    const raising =
                      project.status_data?.total_amount_raising ||
                      project.fund_raising_amount ||
                      0;
                    const progress = calculateProgress(raised, raising);

                    return (
                      <div
                        key={project.project_id}
                        className="border border-gray-200 rounded-lg p-6 hover:border-yellow-300 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                              {project.title}
                            </h3>
                            <p className="text-sm text-gray-600 mb-3">
                              {project.subtitle}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                Target:{" "}
                                <strong className="flex items-center gap-1">
                                  <AedIcon className="w-3 h-3" />
                                  {formatAmount(raising)}
                                </strong>
                              </span>
                              <span className="flex items-center gap-1">
                                Raised:{" "}
                                <strong className="flex items-center gap-1">
                                  <AedIcon className="w-3 h-3" />
                                  {formatAmount(raised)}
                                </strong>
                              </span>
                              <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                                {project.stage_of_project}
                              </span>
                            </div>
                          </div>
                          <span className="text-sm text-gray-500 ml-4">
                            {project.category}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between text-sm text-gray-600 mb-2">
                            <span>Progress</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <FiUsers className="w-4 h-4" />
                              {project.investors?.length || 0} Investors
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => setActiveSection("projects")}
                              className="px-4 py-2 text-sm bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                            >
                              Manage
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  // Default Section Component for other sections
  const DefaultSection = () => {
    const currentSection = menuItems.find((item) => item.id === activeSection);

    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            {currentSection?.icon}
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {currentSection?.label}
          </h2>
          <p className="text-gray-600 mb-6">
            This section is under development. Full functionality coming soon.
          </p>
          <div className="flex gap-3 justify-center">
            <button className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center">
              <FiEye className="mr-2" />
              View Data
            </button>
            <button className="border border-gray-300 hover:border-gray-400 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors flex items-center">
              <FiDownload className="mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 fixed w-full z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left Section */}
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleSidebar}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
              </button>
              <div className="flex items-center space-x-3">
                <div className="bg-yellow-600 p-2 rounded-lg">
                  <FiTrendingUp className="text-white text-xl" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">
                    EternalShares
                  </h1>
                  <p className="text-sm text-gray-600">Admin Panel</p>
                </div>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-4">
              <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <FiBell className="text-gray-600" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </span>
              </button>

              {/* User Profile with Logout Dropdown */}
              <div className="relative">
                <div
                  className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => setShowLogoutDropdown(!showLogoutDropdown)}
                >
                  <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center">
                    <FiUser className="text-white text-sm" />
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-gray-800">
                      Admin User
                    </p>
                    <p className="text-xs text-gray-600">Super Admin</p>
                  </div>
                </div>

                {/* Logout Dropdown */}
                {showLogoutDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-800">
                        Admin User
                      </p>
                      <p className="text-xs text-gray-500">
                        admin@eternalshares.com
                      </p>
                    </div>
                    <button
                      className="w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                      onClick={handleLogout}
                    >
                      <FiLogOut className="mr-3" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Click outside to close dropdown */}
      {showLogoutDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowLogoutDropdown(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex pt-16">
        {/* Sidebar */}
        <aside
          className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-white shadow-sm border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }
          lg:mt-0 mt-16
        `}
        >
          {/* Sidebar Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              {/* Optional: Add sidebar header content here */}
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                  ${
                    activeSection === item.id
                      ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                  }
                `}
              >
                <div
                  className={`
                  p-2 rounded-lg
                  ${
                    activeSection === item.id
                      ? "bg-yellow-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }
                `}
                >
                  {item.icon}
                </div>
                <span className="flex-1 text-left font-medium text-sm">
                  {item.label}
                </span>
                {(
                  item.id === "kyc-aml" ? pendingKyc + pendingAml : item.badge
                ) ? (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {item.id === "kyc-aml"
                      ? pendingKyc + pendingAml
                      : item.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={toggleSidebar}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-6 lg:p-8 min-h-screen bg-gray-50/50 lg:ml-0">
          {/* Render Active Section */}
          {activeSection === "dashboard" && <Dashboard />}
          {activeSection === "users" && <UsersManagement />}
          {activeSection === "projects" && <ProjectsManagement />}
          {activeSection === "kyc-aml" && <KycAmlSection />}
          {activeSection === "exit-management" && <ExitManagement />}
          {activeSection === "exit-management" && <ExitManagement />}
          {activeSection === "gallery" && <GalleryManagement />}
          {activeSection === "documents" && <DocumentsManagement />}
          {activeSection === "chats" && <AdminChatDashboard />}
          {activeSection === "profile" && <ProfileManagment />}
          {/* ✅ ADD THIS LINE */}
          {activeSection === "profits" && <ProfitManagement />}
          {activeSection === "profits" && <ProfitManagement />}
          {![
            "dashboard",
            "users",
            "projects",
            "gallery",
            "documents",
            "kyc-aml",
            "profile",
            "chats",
          ,"profits","exit-management","profits","exit-management"].includes(activeSection) && <DefaultSection />}
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;
