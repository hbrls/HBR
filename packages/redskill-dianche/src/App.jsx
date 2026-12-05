import { useRef, useState } from 'react';
import { ENV } from './env';
import aUrl from './assets/a.jpg';
import bUrl from './assets/b.jpg';
import c1Url from './assets/c1.jpg';
import c2Url from './assets/c2.jpg';
import c3Url from './assets/c3.jpg';
import c4Url from './assets/c4.jpg';
import c5Url from './assets/c5.jpg';
import AvatarButton from './AvatarButton';
import DiancheCanvas from './DiancheCanvas';

export default function App() {
  const canvasRef = useRef(null);
  const [overlayA, setOverlayA] = useState(null);
  const [overlayB, setOverlayB] = useState(null);
  const [overlayC1, setOverlayC1] = useState(null);
  const [overlayC2, setOverlayC2] = useState(null);
  const [overlayC3, setOverlayC3] = useState(null);
  const [overlayC4, setOverlayC4] = useState(null);
  const [overlayC5, setOverlayC5] = useState(null);
  const [quote, setQuote] = useState('博士，我相信你的指挥。');
  const [status, setStatus] = useState('');

  /*
  const handleGenerate = async () => {
    if (ENV === 'dev') {
      setStatus('本地开发环境：已跳过保存');
      return;
    }
    setStatus('正在生成图片…');
    const canvas = canvasRef.current;
    if (!canvas) {
      setStatus('图片生成失败，请重试');
      return;
    }
    const miniTool = window.xhs && window.xhs.miniTool;
    if (!miniTool) {
      setStatus('当前环境不支持保存');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      if (
        typeof miniTool.writeTempFile === 'function' &&
        typeof miniTool.saveImageToPhotosAlbum === 'function'
      ) {
        setStatus('正在处理图片…');
        const res = await miniTool.writeTempFile({ data: dataUrl });
        const filePath = res && res.filePath;
        if (!filePath) {
          setStatus('图片处理失败，请重试');
          return;
        }
        setStatus('正在保存到相册…');
        await miniTool.saveImageToPhotosAlbum({ filePath });
      } else if (typeof miniTool.saveImageToPhotosAlbum === 'function') {
        setStatus('正在保存到相册…');
        await miniTool.saveImageToPhotosAlbum({ filePath: dataUrl });
      } else {
        setStatus('当前版本不支持保存，请升级小红书');
        return;
      }
      setStatus('已保存到相册');
    } catch (error) {
      const msg = (error && (error.errMsg || error.message)) || String(error);
      setStatus(`保存失败：${msg}`);
    }
  };
  */

  const handlePublish = async () => {
    if (ENV === 'dev') {
      setStatus('本地开发环境：已跳过发布');
      return;
    }
    setStatus('正在生成图片…');
    const canvas = canvasRef.current;
    if (!canvas) {
      setStatus('图片生成失败，请重试');
      return;
    }
    const miniTool = window.xhs && window.xhs.miniTool;
    if (!miniTool) {
      setStatus('当前环境不支持发布');
      return;
    }
    if (typeof miniTool.postNote !== 'function') {
      setStatus('当前版本不支持发布，请升级小红书');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      setStatus('正在打开发布页…');
      await miniTool.postNote({
        content: '#每日一道电车难题[话题]#',
        pageType: 'photo_publish',
        mediaInfo: {
          image_resources: [{ url: dataUrl }],
        },
      });
      setStatus('恭喜，发布成功');
    } catch (error) {
      const msg = (error && (error.errMsg || error.message)) || String(error);
      setStatus(`发布失败：${msg}`);
    }
  };

  return (
    <div className="app">
      <DiancheCanvas
        ref={canvasRef}
        puller={overlayA}
        one={overlayB}
        five={[overlayC1, overlayC2, overlayC3, overlayC4, overlayC5]}
        quote={quote}
      />
      <div className="toolbar">
        <AvatarButton label="扳道工" defaultUrl={aUrl} onOverlay={setOverlayA} />
      </div>
      <div className="toolbar">
        <AvatarButton label="一个人" defaultUrl={bUrl} onOverlay={setOverlayB} />
      </div>
      <div className="toolbar">
        <AvatarButton label="五个人" defaultUrl={c1Url} onOverlay={setOverlayC1} />
        <AvatarButton defaultUrl={c2Url} onOverlay={setOverlayC2} />
        <AvatarButton defaultUrl={c3Url} onOverlay={setOverlayC3} />
        <AvatarButton defaultUrl={c4Url} onOverlay={setOverlayC4} />
        <AvatarButton defaultUrl={c5Url} onOverlay={setOverlayC5} />
      </div>
      <div className="toolbar quote-row">
        <input
          className="quote-input"
          type="text"
          value={quote}
          maxLength={20}
          onChange={(e) => setQuote(e.target.value)}
        />
      </div>
      {/*
      <div className="toolbar quote-row">
        <button className="primary-btn" type="button" onClick={handleGenerate}>
          生成难题
        </button>
      </div>
      */}
      <div className="toolbar quote-row">
        <button className="primary-btn" type="button" onClick={handlePublish}>
          发布难题
        </button>
      </div>
      {status && <div className="status-msg" role="status">{status}</div>}
    </div>
  );
}
