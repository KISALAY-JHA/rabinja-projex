'use client';

import React, { useState } from 'react';
import { CheckCircle2, Download, Printer, ShieldCheck, Sparkles } from 'lucide-react';
import type { RabinjathonCertificate } from '@/lib/fake-google-auth';

interface CertificatePreviewProps {
  certificate: RabinjathonCertificate;
}

const TIER_STYLES: Record<
  RabinjathonCertificate['tier'],
  {
    border: string;
    badgeBg: string;
    accentHex: string;
    secondaryHex: string;
    sealText: string;
  }
> = {
  winner: {
    border: 'border-amber-400/70 shadow-[0_0_50px_rgba(245,158,11,0.22)]',
    badgeBg: 'bg-amber-500/15 border-amber-400/50 text-amber-300',
    accentHex: '#F59E0B',
    secondaryHex: '#FDE68A',
    sealText: '1ST PLACE WINNER',
  },
  'runner-up': {
    border: 'border-cyan-400/70 shadow-[0_0_50px_rgba(0,212,255,0.22)]',
    badgeBg: 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300',
    accentHex: '#00D4FF',
    secondaryHex: '#BAE6FD',
    sealText: '2ND PLACE RUNNER-UP',
  },
  'special-mention': {
    border: 'border-purple-400/70 shadow-[0_0_50px_rgba(168,85,247,0.22)]',
    badgeBg: 'bg-purple-500/15 border-purple-400/50 text-purple-300',
    accentHex: '#A855F7',
    secondaryHex: '#E9D5FF',
    sealText: 'SPECIAL MENTION',
  },
  participant: {
    border: 'border-emerald-400/60 shadow-[0_0_45px_rgba(16,185,129,0.18)]',
    badgeBg: 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300',
    accentHex: '#10B981',
    secondaryHex: '#A7F3D0',
    sealText: 'OFFICIAL PARTICIPANT',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let currY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
  }
}

export function CertificatePreview({ certificate }: CertificatePreviewProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  const style = TIER_STYLES[certificate.tier];

  const handleDownloadPng = () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1130;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 1600, 1130);
      bgGrad.addColorStop(0, '#040711');
      bgGrad.addColorStop(0.5, '#070C1C');
      bgGrad.addColorStop(1, '#020409');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1600, 1130);

      // Subtle grid lines
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= 1600; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 1130);
        ctx.stroke();
      }
      for (let y = 0; y <= 1130; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1600, y);
        ctx.stroke();
      }

      // Outer border
      ctx.strokeStyle = style.accentHex;
      ctx.lineWidth = 6;
      ctx.strokeRect(42, 42, 1516, 1046);

      // Inner border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 64, 1472, 1002);

      // Header brand
      ctx.textAlign = 'center';
      ctx.fillStyle = '#00D4FF';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('RABINJA SQUAD  //  RABINJA PROJEX', 800, 140);

      ctx.fillStyle = style.accentHex;
      ctx.font = 'bold 26px monospace';
      ctx.fillText(certificate.eventName.toUpperCase(), 800, 188);

      // Divider
      ctx.strokeStyle = style.accentHex;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(500, 215);
      ctx.lineTo(1100, 215);
      ctx.stroke();

      // Certificate Title
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 46px sans-serif';
      ctx.fillText(certificate.awardTitle, 800, 295);

      // Presented to
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '24px sans-serif';
      ctx.fillText('THIS CERTIFICATE IS PROUDLY PRESENTED TO', 800, 380);

      // Recipient Name
      ctx.fillStyle = style.secondaryHex;
      ctx.font = 'bold 74px sans-serif';
      ctx.fillText(certificate.recipientName, 800, 475);

      // Team & Project
      ctx.fillStyle = '#E5E7EB';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(
        `${certificate.teamName}  •  Project: ${certificate.projectTitle}`,
        800,
        545
      );

      // Rank pill
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(540, 585, 520, 62);
      ctx.strokeStyle = style.accentHex;
      ctx.lineWidth = 2;
      ctx.strokeRect(540, 585, 520, 62);
      ctx.fillStyle = style.accentHex;
      ctx.font = 'bold 28px monospace';
      ctx.fillText(style.sealText, 800, 626);

      // Remarks
      ctx.fillStyle = '#D1D5DB';
      ctx.font = '25px sans-serif';
      wrapCanvasText(ctx, certificate.remarks, 800, 725, 1180, 38);

      // Footer signatures & metadata
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '20px monospace';
      ctx.fillText(`CERTIFICATE ID: ${certificate.certificateId}`, 120, 935);
      ctx.fillText(`ISSUED ON: ${certificate.issuedDate}`, 120, 972);
      ctx.fillText(`VERIFIED EMAIL: ${certificate.email}`, 120, 1009);

      ctx.textAlign = 'right';
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(1140, 955);
      ctx.lineTo(1480, 955);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('RABINJA SQUAD COUNCIL', 1480, 938);
      ctx.fillStyle = '#00D4FF';
      ctx.font = '20px monospace';
      ctx.fillText('Authorized Jury & Organizing Body', 1480, 990);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `rabinjathon-prime-1-certificate-${certificate.certificateId}.png`;
      link.href = url;
      link.click();

      setDownloadedNotice(true);
      setTimeout(() => setDownloadedNotice(false), 3000);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Live Certificate Card */}
      <div
        className={`relative rounded-3xl bg-gradient-to-br from-[#060B19] via-[#040711] to-black border-2 p-6 sm:p-10 text-center overflow-hidden ${style.border}`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,212,255,0.08),transparent_60%)]" />

        <div className="relative z-10 space-y-5">
          {/* Top Brand Line */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pb-4 border-b border-zinc-800/80">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 font-bold tracking-widest">
              <Sparkles size={14} />
              <span>RABINJA SQUAD // OFFICIAL CREDENTIAL</span>
            </div>
            <span
              className={`px-3 py-1 rounded-full border text-[10px] font-mono font-extrabold uppercase tracking-wider ${style.badgeBg}`}
            >
              {style.sealText}
            </span>
          </div>

          {/* Event & Title */}
          <div className="space-y-1.5 pt-2">
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-zinc-400">
              {certificate.eventName}
            </div>
            <h2 className="font-display text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              {certificate.awardTitle}
            </h2>
          </div>

          {/* Recipient */}
          <div className="py-4 space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
              Proudly Presented To
            </p>
            <div className="font-display text-3xl sm:text-5xl font-black text-white">
              {certificate.recipientName}
            </div>
            <p className="text-xs sm:text-sm font-mono text-cyan-300 font-bold">
              {certificate.teamName} • Project: {certificate.projectTitle}
            </p>
          </div>

          {/* Remarks */}
          <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl mx-auto leading-relaxed bg-black/50 border border-zinc-800/80 rounded-2xl p-4">
            {certificate.remarks}
          </p>

          {/* Footer Meta */}
          <div className="pt-4 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-[11px] font-mono text-zinc-400">
            <div>
              <span className="text-zinc-500 block text-[10px]">CERTIFICATE ID</span>
              <strong className="text-white">{certificate.certificateId}</strong>
            </div>
            <div>
              <span className="text-zinc-500 block text-[10px]">RECIPIENT ACCOUNT</span>
              <strong className="text-cyan-300">{certificate.email}</strong>
            </div>
            <div className="sm:text-right">
              <span className="text-zinc-500 block text-[10px]">ISSUED ON</span>
              <strong className="text-white">{certificate.issuedDate}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-300">
          <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
          <span>Verified for {certificate.recipientName} ({certificate.rankLabel})</span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            className="btn btn-primary flex-1 sm:flex-initial justify-center text-xs py-2.5 px-5 font-bold shadow-[0_0_20px_rgba(0,212,255,0.35)]"
          >
            <Download size={14} />
            <span>{downloading ? 'Generating...' : 'Download Certificate (PNG)'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="btn btn-secondary text-xs py-2.5 px-4 font-mono"
          >
            <Printer size={14} />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {downloadedNotice && (
        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 size={15} className="text-emerald-400" />
          <span>
            Downloaded <strong>rabinjathon-prime-1-certificate-{certificate.certificateId}.png</strong>!
          </span>
        </div>
      )}
    </div>
  );
}
