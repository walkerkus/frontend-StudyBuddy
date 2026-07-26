import { createContext, useState, useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

export const PomodoroContext = createContext();

export function PomodoroProvider({ children }) {
    // Defaults
    const FOCUS_MINUTES = 25;
    const SHORT_BREAK_MINUTES = 5;
    const LONG_BREAK_MINUTES = 15;

    const [phase, setPhase] = useState('idle'); // 'idle', 'focus', 'short_break', 'long_break'
    const [timeLeft, setTimeLeft] = useState(FOCUS_MINUTES * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [cyclesCompleted, setCyclesCompleted] = useState(0);
    const [targetCycles, setTargetCycles] = useState(4);
    const [currentCycle, setCurrentCycle] = useState(1);

    const timerRef = useRef(null);

    // Audio for notification
    const playBeep = () => {
        try {
            // A simple beep sound using AudioContext
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(800, audioCtx.currentTime);
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 1);
            oscillator.stop(audioCtx.currentTime + 1);
        } catch (e) {
            console.log("Audio play blocked or not supported", e);
        }
    };

    const startTimer = () => {
        if (phase === 'idle') {
            setPhase('focus');
            setTimeLeft(FOCUS_MINUTES * 60);
        }
        setIsRunning(true);
    };

    const pauseTimer = () => {
        setIsRunning(false);
    };

    const stopTimer = () => {
        setIsRunning(false);
        setPhase('idle');
        setTimeLeft(FOCUS_MINUTES * 60);
        setCurrentCycle(1);
        setCyclesCompleted(0);
    };

    // Log session to backend
    const logSessionToBackend = async (phaseType, durationMins) => {
        try {
            await fetch('/api/pomodoro/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phase: phaseType, duration: durationMins })
            });
        } catch (err) {
            console.error("Failed to log pomodoro", err);
        }
    };

    const handlePhaseComplete = () => {
        setIsRunning(false);
        playBeep();

        if (phase === 'focus') {
            logSessionToBackend('focus', FOCUS_MINUTES);
            const newCompleted = cyclesCompleted + 1;
            setCyclesCompleted(newCompleted);

            if (newCompleted >= targetCycles) {
                // Selesai target
                Swal.fire({
                    title: 'Selamat!',
                    text: `Anda telah menyelesaikan target ${targetCycles} sesi Pomodoro! Waktunya istirahat panjang.`,
                    icon: 'success',
                    confirmButtonText: 'Mulai Istirahat Panjang',
                    allowOutsideClick: false
                }).then(() => {
                    setPhase('long_break');
                    setTimeLeft(LONG_BREAK_MINUTES * 60);
                    setIsRunning(true);
                });
            } else {
                // Istirahat pendek
                Swal.fire({
                    title: 'Waktu Fokus Habis!',
                    text: 'Kerja bagus! Sekarang ambil waktu 5 menit untuk istirahat pendek.',
                    icon: 'info',
                    confirmButtonText: 'Mulai Istirahat',
                    allowOutsideClick: false
                }).then(() => {
                    setPhase('short_break');
                    setTimeLeft(SHORT_BREAK_MINUTES * 60);
                    setIsRunning(true);
                });
            }
        } else if (phase === 'short_break') {
            logSessionToBackend('short_break', SHORT_BREAK_MINUTES);
            setCurrentCycle(prev => prev + 1);
            
            Swal.fire({
                title: 'Waktu Istirahat Habis!',
                text: 'Ayo kembali fokus belajar!',
                icon: 'warning',
                confirmButtonText: 'Mulai Fokus',
                allowOutsideClick: false
            }).then(() => {
                setPhase('focus');
                setTimeLeft(FOCUS_MINUTES * 60);
                setIsRunning(true);
            });
        } else if (phase === 'long_break') {
            logSessionToBackend('long_break', LONG_BREAK_MINUTES);
            Swal.fire({
                title: 'Sesi Pomodoro Selesai',
                text: 'Istirahat panjang telah selesai. Anda bisa memulai siklus baru kapan saja.',
                icon: 'success',
                confirmButtonText: 'Selesai'
            }).then(() => {
                stopTimer();
            });
        }
    };

    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (isRunning && timeLeft === 0) {
            handlePhaseComplete();
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRunning, timeLeft, phase]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <PomodoroContext.Provider value={{
            phase,
            timeLeft,
            isRunning,
            cyclesCompleted,
            targetCycles,
            currentCycle,
            formatTime,
            startTimer,
            pauseTimer,
            stopTimer,
            setTargetCycles
        }}>
            {children}
        </PomodoroContext.Provider>
    );
}
