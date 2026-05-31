import { useEffect, useState } from "react";
import API from "../services/api";
import DeviceModal from "./DeviceModal";
import "../styles/dashboard.css";

import { useRef } from "react";
import axios from "axios";

function DeviceTable() {

    const [devices, setDevices] = useState([]);

    const [modalOpen, setModalOpen] = useState(false);

    const [editingDevice, setEditingDevice] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [groupFilter, setGroupFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [selectedDevice, setSelectedDevice] = useState(null);

    const [detailsModalOpen, setDetailsModalOpen] = useState(false);

    const [deviceDetails, setDeviceDetails] = useState(null);

    const fileInputRef = useRef(null);

    const totalDevices = devices.length;

    const proxmoxCount =
        devices.filter(d => d.groupType === "PROXMOX").length;

    const firewallCount =
        devices.filter(d => d.groupType === "FIREWALL").length;

    const routerCount =
        devices.filter(d => d.groupType === "ROUTER").length;

    const onlineCount =
        devices.filter(d => d.status === "ONLINE").length;

    const offlineCount =
        devices.filter(d => d.status === "OFFLINE").length;

    const unknownCount =
        devices.filter(d => d.status === "UNKNOWN").length;

    useEffect(() => {

        fetchDevices();

        const interval = setInterval(() => {
            fetchDevices();
        }, 10000);

        return () => clearInterval(interval);

    }, []);

    const fetchDevices = async () => {
        const response = await API.get("/devices");
        setDevices(response.data);
    };

    const openDevice = (device) => {

        let url = "";

        if (device.groupType === "PROXMOX") {
            url = `https://${device.ip}:8006`;
        } else {
            url = `https://${device.ip}`;
        }

        window.open(url, "_blank");
    };

    const handleSave = async (device) => {

        if (device.id) {
            await API.put(`/devices/${device.id}`, device);
        } else {
            await API.post("/devices", device);
        }

        setModalOpen(false);
        setEditingDevice(null);

        fetchDevices();
    };

    const handleDelete = async (id) => {

        if (window.confirm("Delete device?")) {
            await API.delete(`/devices/${id}`);
            fetchDevices();
        }
    };


    const filteredDevices = devices.filter((device) => {

        const matchesSearch =
            device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            device.ip.toLowerCase().includes(searchTerm.toLowerCase()) ||
            device.tags.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesGroup =
            groupFilter === "ALL" ||
            device.groupType === groupFilter;

        const matchesStatus =
            statusFilter === "ALL" ||
            device.status === statusFilter;

        return matchesSearch && matchesGroup && matchesStatus;

    });

    const handleUpload = async (event) => {
        const file = event.target.files[0];

        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            await axios.post(
                "http://localhost:8080/api/devices/upload",
                formData
            );

            fetchDevices();

            alert("Upload successful");

            // Clear selected file
            event.target.value = "";

        } catch (error) {
            console.error(error);
            alert("Upload failed");
        }
    };

    const downloadTemplate = () => {

        const csv =
            `name,ip,groupType,tags
Proxmox-01,192.168.1.10,PROXMOX,production`;

        const blob = new Blob(
            [csv],
            { type: "text/csv" }
        );

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;
        a.download = "device-template.csv";

        a.click();
    };


    const getGroupClass = (groupType) => {
        switch (groupType) {
            case "PROXMOX":
                return "proxmox";
            case "FIREWALL":
                return "firewall";
            case "SWITCH":
                return "switch";
            case "ROUTER":
                return "router";
            default:
                return "";
        }
    };

    const openDeviceDetails = async (device) => {

        setSelectedDevice(device);

        try {

            const response = await axios.get(
                `http://localhost:8080/api/devices/${device.id}/details`
            );

            setDeviceDetails(response.data);

        } catch (error) {

            console.error(error);

        }

        setDetailsModalOpen(true);
    };

    return (
        <div className="dashboard">

            <div className="header">

                <div>
                    <h1>Infrastructure Dashboard</h1>
                    <p>Proxmox & Firewall Inventory</p>
                </div>


            </div>

            <div className="stats-grid">

                <div className="stat-card"
                    onClick={() => {
                        setGroupFilter("ALL");
                        setStatusFilter("ALL");
                        setSearchTerm("");
                    }}
                >
                    <div className="stat-label">Total Devices</div>
                    <div className="stat-value">{totalDevices}</div>
                </div>

                <div className="stat-card proxmox-card"
                    onClick={() => setGroupFilter("PROXMOX")}
                >
                    <div className="stat-label">Proxmox</div>
                    <div className="stat-value">{proxmoxCount}</div>
                </div>

                <div className="stat-card firewall-card"
                    onClick={() => setGroupFilter("FIREWALL")}
                >
                    <div className="stat-label">Firewalls</div>
                    <div className="stat-value">{firewallCount}</div>
                </div>

                <div className="stat-card router-card"
                    onClick={() => setGroupFilter("ROUTER")}
                >
                    <div className="stat-label">Routers</div>
                    <div className="stat-value">{routerCount}</div>
                </div>

                <div
                    className="stat-card online-card"
                    onClick={() => setStatusFilter("ONLINE")}
                >
                    <div className="stat-label">Online</div>
                    <div className="stat-value">{onlineCount}</div>
                </div>

                <div
                    className="stat-card offline-card"
                    onClick={() => setStatusFilter("OFFLINE")}
                >
                    <div className="stat-label">Offline</div>
                    <div className="stat-value">{offlineCount}</div>
                </div>

                <div
                    className="stat-card unknown-card"
                    onClick={() => setStatusFilter("UNKNOWN")}
                >
                    <div className="stat-label">Unknown</div>
                    <div className="stat-value">{unknownCount}</div>
                </div>

            </div>

            <div className="toolbar">


                <input
                    type="text"
                    placeholder="Search devices..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                />

                <select
                    value={groupFilter}
                    onChange={(e) => setGroupFilter(e.target.value)}
                    className="filter-select"
                >
                    <option value="ALL">All Groups</option>
                    <option value="PROXMOX">Proxmox</option>
                    <option value="FIREWALL">Firewall</option>
                    <option value="ROUTER">Router</option>
                </select>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="filter-select"
                >
                    <option value="ALL">All Status</option>
                    <option value="ONLINE">
                        Online ({devices.filter(d => d.status === "ONLINE").length})
                    </option>

                    <option value="OFFLINE">
                        Offline ({devices.filter(d => d.status === "OFFLINE").length})
                    </option>

                    <option value="UNKNOWN">
                        Unknown ({devices.filter(d => d.status === "UNKNOWN").length})
                    </option>
                </select>


                <button
                    className="add-btn"
                    onClick={() => {
                        setEditingDevice(null);
                        setModalOpen(true);
                    }}
                >
                    Add Device
                </button>

                <button
                    className="upload-btn"
                    onClick={() => fileInputRef.current.click()}
                >
                    Bulk Upload
                </button>

                <input
                    type="file"
                    accept=".csv"
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    onChange={handleUpload}
                />

                <button
                    className="download-template-btn"
                    onClick={downloadTemplate}
                >
                    Download Template
                </button>

            </div>

            <div className="upload-note">
                <strong>Bulk Upload Guide:</strong>
                Download the CSV template, fill in the device details, and upload the completed file using the Bulk Upload button.
                Required columns are:
                <code> name, ip, groupType, tags </code>.
            </div>

            <div className="table-container">

                <div className="scroll-table">

                    <table>

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>IP</th>
                                <th>Group</th>
                                <th>Tags</th>
                                <th>Actions</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredDevices.map((device) => (

                                <tr key={device.id}>

                                    <td>

                                        <button
                                            className="link-btn"
                                            onClick={() => openDeviceDetails(device)}
                                        >
                                            {device.name}
                                        </button>

                                    </td>

                                    <td>

                                        <button
                                            className="link-btn"
                                            onClick={() => openDevice(device)}
                                        >
                                            {device.ip}
                                        </button>

                                    </td>

                                    <td>
                                        <span
                                            className={`group-badge ${getGroupClass(device.groupType)}`}
                                        >
                                            {device.groupType}
                                        </span>
                                    </td>

                                    <td>

                                        {device.tags?.split(",").map((tag, index) => (

                                            <span
                                                key={index}
                                                className="tag"
                                            >
                                                {tag.trim()}
                                            </span>

                                        ))}

                                    </td>

                                    <td>

                                        <button
                                            className="action-btn edit-btn"
                                            onClick={() => {
                                                setEditingDevice(device);
                                                setModalOpen(true);
                                            }}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="action-btn delete-btn"
                                            onClick={() => handleDelete(device.id)}
                                        >
                                            Delete
                                        </button>

                                    </td>

                                    <td>
                                        <span
                                            className={
                                                device.status === "ONLINE"
                                                    ? "status online"
                                                    : "status offline"
                                            }
                                        >
                                            {device.status}
                                        </span>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

            <DeviceModal
                isOpen={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setEditingDevice(null);
                }}
                onSave={handleSave}
                editingDevice={editingDevice}
            />

            {detailsModalOpen && (
                <div className="modal-overlay">

                    <div className="details-modal">

                        <h2>Device Details</h2>

                        <p>
                            <strong>Name:</strong> {selectedDevice.name}
                        </p>

                        <p>
                            <strong>IP:</strong> {selectedDevice.ip}
                        </p>

                        <p>
                            <strong>Group:</strong> {selectedDevice.groupType}
                        </p>

                        <p>
                            <strong>Tags:</strong> {selectedDevice.tags}
                        </p>

                        <p>
                            <strong>Status:</strong> {selectedDevice.status}
                        </p>

                        <hr />

                        {deviceDetails && (
                            <>
                                <h3>Infrastructure Details</h3>

                                <p>
                                    <strong>Nodes:</strong>
                                    {deviceDetails.nodes}
                                </p>

                                <p>
                                    <strong>Running VMs:</strong>
                                    {deviceDetails.runningVms}
                                </p>

                                <p>
                                    <strong>Storage Usage:</strong>
                                    {deviceDetails.storageUsage}
                                </p>
                            </>
                        )}

                        <div className="modal-actions">

                            <button
                                className="close-btn"
                                onClick={() => setDetailsModalOpen(false)}
                            >
                                Close
                            </button>

                            <button
                                className="open-btn"
                                onClick={() => {

                                    const url =
                                        selectedDevice.groupType === "PROXMOX"
                                            ? `https://${selectedDevice.ip}:8006`
                                            : `https://${selectedDevice.ip}`;

                                    window.open(url, "_blank");
                                }}
                            >
                                Open Device
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default DeviceTable;