import { useNavigate as useRouterNavigate } from "react-router-dom";
import { FilePrecheck } from "../../components/FilePrecheck";
import { useSession } from "../../context/SessionContext";
import { useUpload } from "../../context/UploadContext";

export function PrecheckPage() {
  const navigate = useRouterNavigate();
  const { selectedFile, setSelectedFile, uploadStartTime } = useUpload();
  const { trackKPI } = useSession();

  if (!selectedFile) {
    setTimeout(() => navigate("/upload"), 0);
    return null;
  }

  const handleApprove = () => {
    trackKPI("precheck_pass", {
      fileName: selectedFile.name,
      precheckDuration: Date.now() - uploadStartTime,
    });
    navigate("/processing");
  };

  const handleRetake = () => {
    trackKPI("retry_upload", {
      reason: "user_initiated",
      source: "precheck_retake",
    });
    setSelectedFile(null);
    navigate("/upload");
  };

  const handleContinueAnyway = () => {
    trackKPI("Precheck Override", {
      fileName: selectedFile.name,
      reason: "user_continue_anyway",
    });
    navigate("/processing");
  };

  return (
    <FilePrecheck
      file={selectedFile}
      onApprove={handleApprove}
      onRetake={handleRetake}
      onContinueAnyway={handleContinueAnyway}
    />
  );
}