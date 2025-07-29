import React, { useState } from "react";

const RoomList: React.FC = () => {
  const [rooms, setRooms] = useState<number[]>([]);

  const addRoom = () => {
    setRooms((prev) => [...prev, prev.length + 1]); // 번호는 1부터 시작
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>방 목록</h1>
      <button onClick={addRoom}>추가</button>

      <div style={{ marginTop: "20px" }}>
        {rooms.map((roomNumber) => (
          <div key={roomNumber} style={{ marginBottom: "10px" }}>
            <button><a href={`/webrtc/${roomNumber}`}>🔹 {roomNumber}번방</a></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoomList;