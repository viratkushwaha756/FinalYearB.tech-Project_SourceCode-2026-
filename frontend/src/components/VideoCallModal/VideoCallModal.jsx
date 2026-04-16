import React, { useState, useRef, useEffect, useCallback } from 'react';
import Peer from 'peerjs';
import './VideoCallModal.css';

const generateRoomId = () => Math.random().toString(36).substring(2, 10);

const VideoCallModal = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState('choose'); // 'choose' | 'host' | 'join' | 'connecting' | 'in-call'
  const [roomId, setRoomId] = useState('');
  const [joinId, setJoinId] = useState('');
  const [error, setError] = useState('');
  const [remoteStream, setRemoteStream] = useState(null);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const localStreamRef = useRef(null);

  const getLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      return stream;
    } catch (err) {
      setError('Camera/microphone access denied or not available.');
      return null;
    }
  }, []);

  const cleanup = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(t => t.stop());
      localStreamRef.current = null;
    }
    if (peerRef.current && !peerRef.current.destroyed) peerRef.current.destroy();
    peerRef.current = null;
    setRemoteStream(null);
    setError('');
  }, []);

  useEffect(() => {
    if (!isOpen) {
      cleanup();
      setMode('choose');
      setRoomId('');
      setJoinId('');
    }
  }, [isOpen, cleanup]);

  useEffect(() => () => cleanup(), [cleanup]);

  const startAsHost = async () => {
    setError('');
    const id = roomId || generateRoomId();
    setRoomId(id);
    const stream = await getLocalStream();
    if (!stream) return;

    try {
      const peer = new Peer(id, {
        host: '0.peerjs.com',
        secure: true,
        path: '/'
      });
      peerRef.current = peer;

      peer.on('open', () => setMode('in-call'));
      peer.on('call', (call) => {
        call.answer(stream);
        call.on('stream', (remote) => {
          setRemoteStream(remote);
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remote;
        });
      });
      peer.on('error', (err) => setError(err.message || 'Connection error'));
    } catch (err) {
      setError(err.message || 'Failed to start call');
    }
  };

  const joinCall = async () => {
    if (!joinId.trim()) {
      setError('Please enter the Call ID');
      return;
    }
    setError('');
    setMode('connecting');
    const stream = await getLocalStream();
    if (!stream) {
      setMode('join');
      return;
    }

    try {
      const peer = new Peer(undefined, {
        host: '0.peerjs.com',
        secure: true,
        path: '/'
      });
      peerRef.current = peer;

      peer.on('open', () => {
        const call = peer.call(joinId.trim(), stream);
        call.on('stream', (remote) => {
          setRemoteStream(remote);
          setMode('in-call');
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remote;
        });
        call.on('error', (err) => setError(err.message || 'Failed to connect'));
      });
      peer.on('error', (err) => setError(err.message || 'Connection error'));
    } catch (err) {
      setError(err.message || 'Failed to join');
      setMode('join');
    }
  };

  const endCall = () => {
    cleanup();
    setMode('choose');
    setRoomId('');
    setJoinId('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="video-call-overlay" onClick={(e) => e.target.className === 'video-call-overlay' && endCall()}>
      <div className="video-call-modal">
        <div className="video-call-header">
          <h3><i className="fas fa-video"></i> Video Call</h3>
          <button type="button" className="video-call-close" onClick={endCall} aria-label="Close">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="video-call-body">
          {mode === 'choose' && (
            <div className="video-call-choose">
              <button type="button" className="video-call-btn primary" onClick={() => setMode('host')}>
                <i className="fas fa-video"></i> Start a call
              </button>
              <button type="button" className="video-call-btn secondary" onClick={() => setMode('join')}>
                <i className="fas fa-phone-alt"></i> Join with Call ID
              </button>
            </div>
          )}

          {mode === 'host' && (
            <div className="video-call-host">
              <div className="video-preview">
                <video ref={localVideoRef} autoPlay muted playsInline className="local-video" />
              </div>
              <div className="video-call-actions">
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="Call ID (leave empty to generate)"
                  className="video-call-input"
                />
                <button type="button" className="video-call-btn primary" onClick={startAsHost}>
                  <i className="fas fa-broadcast-tower"></i> Create room & share ID
                </button>
              </div>
            </div>
          )}

          {mode === 'join' && (
            <div className="video-call-join">
              <div className="video-preview">
                <video ref={localVideoRef} autoPlay muted playsInline className="local-video" />
                <div className="video-placeholder" style={{ display: localStreamRef.current ? 'none' : 'flex' }}>
                  <i className="fas fa-video-slash"></i> Camera will start when you join
                </div>
              </div>
              <input
                type="text"
                value={joinId}
                onChange={(e) => setJoinId(e.target.value)}
                placeholder="Enter Call ID from host"
                className="video-call-input"
              />
              <button type="button" className="video-call-btn primary" onClick={joinCall}>
                <i className="fas fa-phone-alt"></i> Join call
              </button>
              <button type="button" className="video-call-btn secondary" onClick={() => { setMode('choose'); setJoinId(''); cleanup(); }}>Back</button>
            </div>
          )}

          {mode === 'connecting' && (
            <div className="video-call-connecting">
              <div className="video-preview"><video ref={localVideoRef} autoPlay muted playsInline className="local-video" /></div>
              <p><i className="fas fa-spinner fa-spin"></i> Connecting...</p>
            </div>
          )}

          {mode === 'in-call' && (
            <div className="video-call-active">
              <div className="video-grid">
                <div className="video-tile remote">
                  <video ref={remoteVideoRef} autoPlay playsInline className="remote-video" />
                  {!remoteStream && <div className="video-placeholder">Waiting for other participant...</div>}
                </div>
                <div className="video-tile local">
                  <video ref={localVideoRef} autoPlay muted playsInline className="local-video" />
                </div>
              </div>
              <div className="video-call-id-bar">
                {roomId && <span>Call ID: <strong>{roomId}</strong> — Share this so others can join</span>}
              </div>
              <button type="button" className="video-call-end" onClick={endCall}>
                <i className="fas fa-phone-slash"></i> End call
              </button>
            </div>
          )}

          {error && <div className="video-call-error"><i className="fas fa-exclamation-circle"></i> {error}</div>}
        </div>
      </div>
    </div>
  );
};

export default VideoCallModal;
