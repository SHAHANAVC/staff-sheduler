import React, { useState, useEffect } from "react";
import api from "../../api";
import { Button, Card, Spinner, Alert } from "react-bootstrap";
import { ArrowClockwise, QrCode } from "react-bootstrap-icons";

function QRGenerator() {
    const [qrData, setQrData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const adminId = localStorage.getItem("commonid"); // Assuming commonid is stored after login
console.log(adminId);

    const fetchQR = async (token = null) => {
        setLoading(true);
        setError(null);
        try {
            const url = token
                ? `/admin/qr-generator/${adminId}?token=${token}`
                : `/admin/qr-generator/${adminId}`;

            const res = await api.get(url);
            setQrData(res.data.data);
        } catch (err) {
            console.error("QR Fetch Error:", err);
            setError("Failed to fetch QR code. Ensure you have admin access.");
        } finally {
            setLoading(false);
        }
    };

    const generateNewToken = () => {
        const newToken = Math.random().toString(36).substring(2, 12).toUpperCase();
        fetchQR(newToken);
    };

    useEffect(() => {

    fetchQR();
       
    }, [adminId]);

    return (
        <div className="qr-container py-4">
            <Card className="shadow-sm border-0 rounded-4 overflow-hidden">
                <Card.Header className="bg-primary text-white py-3">
                    <h4 className="mb-0 d-flex align-items-center">
                        <QrCode className="me-2" /> Attendance QR System
                    </h4>
                </Card.Header>
                <Card.Body className="text-center p-5">
                    {error && <Alert variant="danger">{error}</Alert>}

                    <div className="qr-display mb-4">
                        {loading ? (
                            <div className="py-5">
                                <Spinner animation="border" variant="primary" />
                                <p className="mt-3 text-muted">Processing...</p>
                            </div>
                        ) : qrData ? (
                            <div className="animate__animated animate__fadeIn">
                                <img
                                    src={qrData.qrurl || qrData.oldqr}
                                    alt="Attendance QR"
                                    className="img-fluid border p-3 rounded-4 bg-white shadow-sm"
                                    style={{ maxWidth: "300px" }}
                                />
                                <div className="mt-3">
                                    <Badge bg="light" text="dark" className="p-2 border">
                                        Current Token: <strong>{qrData.token}</strong>
                                    </Badge>
                                </div>
                            </div>
                        ) : (
                            <div className="py-5 text-muted">
                                <QrCode size={64} className="opacity-25 mb-3" />
                                <p>No QR code available</p>
                            </div>
                        )}
                    </div>

                    <div className="d-grid gap-2 col-md-6 mx-auto">
                        <Button
                            variant="primary"
                            size="lg"
                            onClick={generateNewToken}
                            disabled={loading}
                            className="rounded-pill shadow-sm mb-3"
                        >
                            <ArrowClockwise className={`me-2 ${loading ? 'spin' : ''}`} />
                            Generate New Token
                        </Button>

                        {qrData && (
                            <Button
                                variant="outline-success"
                                size="lg"
                                className="rounded-pill shadow-sm"
                                onClick={() => {
                                    const link = document.createElement("a");
                                    link.href = qrData.qrurl || qrData.oldqr;
                                    link.download = `attendance-qr-${qrData.token}.png`;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                }}
                            >
                                <QrCode className="me-2" /> Download QR Code
                            </Button>
                        )}

                        <p className="text-muted small mt-2">
                            {qrData ? "Download this QR code for physical display or digital sharing." : "Generate a new token to refresh the attendance QR code for all staff members."}
                        </p>
                    </div>
                </Card.Body>
            </Card>

            <style>{`
        .spin { animation: rotate 1s linear infinite; }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .rounded-4 { border-radius: 1.5rem !important; }
      `}</style>
        </div>
    );
}

// Simple Badge component if not imported from bootstrap
const Badge = ({ children, bg, text, className }) => (
    <span className={`badge bg-${bg} text-${text} ${className}`}>
        {children}
    </span>
);

export default QRGenerator;
