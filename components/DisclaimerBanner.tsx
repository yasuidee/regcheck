'use client';

export default function DisclaimerBanner() {
  return (
    <div className="bg-amber-50 border border-amber-300 rounded-lg px-4 py-3 text-sm text-amber-900 flex gap-2 items-start">
      <span className="text-amber-500 text-base mt-0.5 flex-shrink-0">⚠️</span>
      <p>
        <strong>免責事項：</strong>
        本ツールは事前スクリーニングであり、通関・適法性を保証しません。最終判断は各国当局・専門家にご確認ください。
        規制情報は定期的に変更されるため、最新情報は各国当局の公式情報源を必ずご確認ください。
      </p>
    </div>
  );
}
