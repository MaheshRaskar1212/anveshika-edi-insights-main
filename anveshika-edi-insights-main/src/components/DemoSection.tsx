import { useState } from "react";
import { motion } from "framer-motion";
import {
  Upload,
  FileText,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  CheckCircle,
  MessageSquare,
} from "lucide-react";

const TreeNode = ({ node, depth = 0 }) => {
  const [open, setOpen] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <button
        onClick={() => hasChildren && setOpen(!open)}
        className="flex items-center gap-2 w-full text-left py-1 text-sm hover:bg-muted/50 rounded"
        style={{ paddingLeft: `${depth * 16}px` }}
      >
        {hasChildren ? (
          open ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )
        ) : (
          <span className="w-3.5" />
        )}

        <span className="font-mono text-xs">{node.label}</span>
      </button>

      {open &&
        hasChildren &&
        node.children.map((child, i) => (
          <TreeNode key={i} node={child} depth={depth + 1} />
        ))}
    </div>
  );
};

const DemoSection = () => {
  const [activeTab, setActiveTab] = useState("structure");
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [treeData, setTreeData] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [segmentCount, setSegmentCount] = useState(0);

  const handleFileUpload = async (file) => {
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/parse-edi",{
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      setMetadata(data.metadata);
      setSegmentCount(data.segment_count);

      const nodes = data.segments.map((seg) => ({
        label: `${seg.segment_id} – ${seg.elements.join("*")}`,
      }));

      setTreeData([
        {
          label: "EDI Segments",
          children: nodes,
        },
      ]);

      setFileName(file.name);
    } catch (err) {
      console.error(err);
      alert("Error parsing file");
    }

    setLoading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();

    const file = e.dataTransfer.files[0];
    if (!file) return;

    handleFileUpload(file);
  };

  const handleInput = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    handleFileUpload(file);
  };

  return (
    <section id="demo" className="py-24">
      <div className="section-container">

        {/* Upload Area */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="max-w-xl mx-auto mb-10"
        >
          <label className="glass-card p-10 flex flex-col items-center gap-4 cursor-pointer border border-dashed hover:border-primary">
            <Upload className="w-8 h-8 text-primary" />

            <div className="text-center">
              <p className="font-semibold">Drag & Drop EDI File</p>
              <p className="text-xs text-muted-foreground">
                Upload .edi file to analyze
              </p>
            </div>

            <input
              type="file"
              accept=".edi,.txt,.dat,.x12"
              className="hidden"
              onChange={handleInput}
            />
          </label>
        </div>

        {loading && (
          <p className="text-center text-muted-foreground">
            Parsing EDI file...
          </p>
        )}

        {metadata && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-5xl mx-auto"
          >
            {/* File Info */}
            <div className="glass-card p-4 mb-4 flex items-center gap-4 text-sm">

              <FileText className="w-4 h-4 text-primary" />

              <span className="font-medium">{fileName}</span>

              <span className="ml-auto text-xs text-muted-foreground">
                Transaction:{" "}
                <span className="text-accent">
                  {metadata.transaction_type}
                </span>
              </span>

              <span className="text-xs text-muted-foreground">
                Segments: {segmentCount}
              </span>

            </div>

            {/* Metadata */}
            <div className="glass-card p-4 mb-4 text-sm">
              <p>
                <strong>Sender:</strong> {metadata.sender_id}
              </p>
              <p>
                <strong>Receiver:</strong> {metadata.receiver_id}
              </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-4">
              {[
                { key: "structure", label: "Structure" },
                { key: "assistant", label: "AI Assistant" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded text-sm ${
                    activeTab === tab.key
                      ? "bg-primary/20 text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Structure */}
            {activeTab === "structure" && (
              <div className="glass-card p-4">
                {treeData.map((node, i) => (
                  <TreeNode key={i} node={node} />
                ))}
              </div>
            )}

            {/* AI Assistant */}
            {activeTab === "assistant" && (
              <div className="glass-card p-4">
                <div className="flex gap-2">
                  <MessageSquare className="w-4 h-4 text-primary" />
                  <p className="text-sm text-muted-foreground">
                    Ask AI about the parsed EDI segments.
                  </p>
                </div>
              </div>
            )}

          </motion.div>
        )}
      </div>
    </section>
  );
};

export default DemoSection;