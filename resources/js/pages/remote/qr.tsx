import { Head } from '@inertiajs/react';
import { QRCodeSVG } from 'qrcode.react';

type Props = {
    remoteUrl: string;
    code: string;
};

export default function RemoteQr({ remoteUrl, code }: Props) {
    return (
        <>
            <Head title="Scan to join - VibeStage Remote" />
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#FDFDFC] p-6 dark:bg-[#0a0a0a]">
                <div className="mx-auto max-w-sm rounded-xl border border-[#e3e3e0] bg-white p-8 shadow-sm dark:border-[#3E3E3A] dark:bg-[#161615]">
                    <h1 className="mb-2 text-center text-lg font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                        Scan to join
                    </h1>
                    <p className="mb-6 text-center text-sm text-[#706f6c] dark:text-[#A1A09A]">
                        Point your camera at the QR code to open the remote
                    </p>
                    <div className="flex justify-center">
                        <QRCodeSVG
                            value={remoteUrl}
                            size={256}
                            level="M"
                            includeMargin
                            className="rounded-lg"
                        />
                    </div>
                    <p className="mt-6 text-center text-xs text-[#706f6c] dark:text-[#A1A09A]">
                        Or visit: /r/{code}
                    </p>
                </div>
            </div>
        </>
    );
}
