'use client';

export default function DisclaimerBanner({ compact }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="text-xs text-gray-400 text-center py-2">
        ⚠ 本ツールは事前スクリーニングです。通関・適法性を保証しません。最終判断は各国当局・専門家にご確認ください。
      </p>
    );
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex gap-3 items-start">
      <span className="text-amber-500 mt-0.5 flex-shrink-0 text-base">⚠️</span>
      <p className="text-xs text-amber-900 leading-relaxed">
        <strong className="font-semibold">免責事項：</strong>
        本ツールは事前スクリーニングであり、通関・適法性を保証しません。
        最終判断は各国当局・専門家にご確認ください。
        規制情報は定期的に変更されるため、最新情報は各国当局の公式情報源を必ずご確認ください。
      </p>
    </div>
  );
}
