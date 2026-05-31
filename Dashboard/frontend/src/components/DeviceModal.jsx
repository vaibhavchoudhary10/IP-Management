import { useState, useEffect } from "react";

function DeviceModal({ isOpen, onClose, onSave, editingDevice }) {

  const [device, setDevice] = useState({
    name: "",
    ip: "",
    groupType: "PROXMOX",
    tags: "",
  });


  useEffect(() => {

  if (editingDevice) {

    setDevice(editingDevice);

  } else {

    setDevice({
      name: "",
      ip: "",
      groupType: "PROXMOX",
      tags: "",
    });

  }

}, [editingDevice, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setDevice({
      ...device,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = () => {
    onSave(device);
  };

  return (
    <div className="modal-overlay">

      <div className="modal">

        <h2>
          {editingDevice ? "Edit Device" : "Add Device"}
        </h2>

        <input
          name="name"
          placeholder="Device Name"
          value={device.name}
          onChange={handleChange}
        />

        <input
          name="ip"
          placeholder="IP Address"
          value={device.ip}
          onChange={handleChange}
        />

        <select
          name="groupType"
          value={device.groupType}
          onChange={handleChange}
        >
          <option value="PROXMOX">PROXMOX</option>
          <option value="FIREWALL">FIREWALL</option>
          <option value="ROUTER">ROUTER</option>
        </select>

        <input
          name="tags"
          placeholder="production,backup"
          value={device.tags}
          onChange={handleChange}
        />

        <div className="modal-buttons">

          <button
            className="cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="save-btn"
            onClick={handleSubmit}
          >
            Save
          </button>

        </div>

      </div>

    </div>
  );
}

export default DeviceModal;