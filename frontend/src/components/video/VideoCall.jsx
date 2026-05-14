import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlinePhone, HiOutlinePhoneXMark, HiOutlineMicrophone,
  HiOutlineVideoCamera, HiOutlineSpeakerXMark, HiOutlineUserGroup,
  HiOutlineChatBubbleLeftRight
} from 'react-icons/hi2';
import { useSocket } from '../../hooks/useSocket';
import Avatar from '../common/Avatar';

const VideoCall = ({ workspaceId, userId, userName, onClose }) => {
  const { socket } = useSocket(userId);
  const [inCall, setInCall] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [showChat, setShowChat] = useState(false);
  
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnections = useRef({});
  const remoteVideoRefs = useRef({});

  // Start local stream
  const startLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      return stream;
    } catch (err) {
      console.error('Failed to get media devices:', err);
      alert('Camera and microphone access is required for video calls');
      return null;
    }
  };

  // Create peer connection
  const createPeerConnection = (participantId, stream) => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    // Add local stream
    if (stream) {
      stream.getTracks().forEach(track => pc.addTrack(track, stream));
    }

    // ICE candidate
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('video:ice-candidate', {
          to: participantId,
          candidate: event.candidate,
          from: socket.id
        });
      }
    };

    // Remote stream
    pc.ontrack = (event) => {
      const remoteVideo = remoteVideoRefs.current[participantId];
      if (remoteVideo) {
        remoteVideo.srcObject = event.streams[0];
      }
    };

    peerConnections.current[participantId] = pc;
    return pc;
  };

  // Join call
  const joinCall = async () => {
    const stream = await startLocalStream();
    if (!stream) return;

    setInCall(true);
    socket.emit('video:join', { workspaceId, userId, userName });

    // Listen for new participants
    socket.on('video:user-joined', async ({ userId: newUserId, socketId }) => {
      setParticipants(prev => [...prev, { userId: newUserId, socketId }]);
      
      const pc = createPeerConnection(socketId, stream);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      
      socket.emit('video:offer', {
        to: socketId,
        offer,
        from: socket.id
      });
    });

    // Handle offer
    socket.on('video:offer', async ({ offer, from }) => {
      const pc = createPeerConnection(from, stream);
      await pc.setRemoteDescription(offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      
      socket.emit('video:answer', {
        to: from,
        answer,
        from: socket.id
      });
    });

    // Handle answer
    socket.on('video:answer', async ({ answer, from }) => {
      const pc = peerConnections.current[from];
      if (pc) {
        await pc.setRemoteDescription(answer);
      }
    });

    // Handle ICE candidates
    socket.on('video:ice-candidate', async ({ candidate, from }) => {
      const pc = peerConnections.current[from];
      if (pc) {
        await pc.addIceCandidate(candidate);
      }
    });

    // User left
    socket.on('video:user-left', ({ userId: leftUserId }) => {
      setParticipants(prev => prev.filter(p => p.userId !== leftUserId));
      if (peerConnections.current[leftUserId]) {
        peerConnections.current[leftUserId].close();
        delete peerConnections.current[leftUserId];
      }
    });

    // Chat messages
    socket.on('video:message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
  };

  // Leave call
  const leaveCall = () => {
    // Close all peer connections
    Object.values(peerConnections.current).forEach(pc => pc.close());
    peerConnections.current = {};
    
    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    
    socket.emit('video:leave', { workspaceId, userId });
    socket.off('video:user-joined');
    socket.off('video:offer');
    socket.off('video:answer');
    socket.off('video:ice-candidate');
    socket.off('video:user-left');
    socket.off('video:message');
    
    setInCall(false);
    setParticipants([]);
    setMessages([]);
    onClose();
  };

  // Toggle mute
  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = muted;
      });
      setMuted(!muted);
      socket.emit('video:toggle-audio', { workspaceId, userId, muted: !muted });
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach(track => {
        track.enabled = videoOff;
      });
      setVideoOff(!videoOff);
      socket.emit('video:toggle-video', { workspaceId, userId, videoOff: !videoOff });
    }
  };

  // Send chat message
  const sendChatMessage = () => {
    if (!chatInput.trim()) return;
    const msg = { user: userName, text: chatInput, time: new Date().toISOString() };
    socket.emit('video:message', { workspaceId, message: msg });
    setMessages(prev => [...prev, msg]);
    setChatInput('');
  };

  return (
    <>
      {/* Call Button */}
      {!inCall && (
        <motion.button
          onClick={joinCall}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-xl font-medium text-sm shadow-lg hover:bg-green-600 transition-colors"
        >
          <HiOutlinePhone className="w-5 h-5" />
          Start Video Call
        </motion.button>
      )}

      {/* Video Call UI */}
      <AnimatePresence>
        {inCall && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 bg-gray-900 flex flex-col"
          >
            {/* Video Grid */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 p-4">
              {/* Local Video */}
              <div className="relative bg-gray-800 rounded-xl overflow-hidden">
                <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded-lg">
                  You {muted && '(Muted)'} {videoOff && '(Video Off)'}
                </div>
              </div>

              {/* Remote Videos */}
              {participants.map(p => (
                <div key={p.userId} className="relative bg-gray-800 rounded-xl overflow-hidden">
                  <video
                    ref={el => remoteVideoRefs.current[p.socketId] = el}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded-lg">
                    {p.userId === userId ? 'You' : `User ${p.userId.slice(-4)}`}
                  </div>
                </div>
              ))}

              {participants.length === 0 && (
                <div className="flex items-center justify-center text-white/50">
                  <div className="text-center">
                    <HiOutlineUserGroup className="w-12 h-12 mx-auto mb-2" />
                    <p>Waiting for others to join...</p>
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="bg-gray-800 p-4 flex items-center justify-center gap-4">
              <button onClick={toggleMute} className={`p-3 rounded-full ${muted ? 'bg-red-500' : 'bg-gray-600'} text-white hover:opacity-80 transition-colors`}>
                {muted ? <HiOutlineSpeakerXMark className="w-5 h-5" /> : <HiOutlineMicrophone className="w-5 h-5" />}
              </button>
              <button onClick={toggleVideo} className={`p-3 rounded-full ${videoOff ? 'bg-red-500' : 'bg-gray-600'} text-white hover:opacity-80 transition-colors`}>
                <HiOutlineVideoCamera className="w-5 h-5" />
              </button>
              <button onClick={() => setShowChat(!showChat)} className="p-3 rounded-full bg-gray-600 text-white hover:opacity-80 transition-colors">
                <HiOutlineChatBubbleLeftRight className="w-5 h-5" />
              </button>
              <button onClick={leaveCall} className="p-4 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors">
                <HiOutlinePhoneXMark className="w-6 h-6" />
              </button>
            </div>

            {/* Chat Panel */}
            <AnimatePresence>
              {showChat && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 200 }}
                  exit={{ height: 0 }}
                  className="bg-gray-800 border-t border-gray-700 overflow-hidden"
                >
                  <div className="h-full flex flex-col p-3">
                    <div className="flex-1 overflow-y-auto space-y-2 mb-2">
                      {messages.map((msg, i) => (
                        <div key={i} className="text-sm">
                          <span className="text-blue-400 font-medium">{msg.user}: </span>
                          <span className="text-gray-300">{msg.text}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && sendChatMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg text-sm outline-none"
                      />
                      <button onClick={sendChatMessage} className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">Send</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default VideoCall;