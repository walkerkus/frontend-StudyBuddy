import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { PomodoroContext } from '../context/PomodoroContext';

export default function TimerBadge() {
    const navigate = useNavigate();
    const { timeLeft, formatTime, phase } = useContext(PomodoroContext);

    const getBgColor = () => {
        if (phase === 'focus') return '#fde047'; // yellow warning
        if (phase === 'short_break' || phase === 'long_break') return '#86efac'; // green
        return '#fde047';
    };

    const getIcon = () => {
        if (phase === 'focus') return 'bi-fire text-danger';
        if (phase === 'short_break' || phase === 'long_break') return 'bi-cup-hot-fill text-success';
        return 'bi-clock-fill';
    };

    return (
        <div 
            className="text-dark px-2 py-1 rounded-pill fw-bold shadow-sm" 
            style={{ 
                fontSize: '0.75rem', 
                display: 'flex', 
                alignItems: 'center', 
                backgroundColor: getBgColor(), 
                cursor: 'pointer',
                transition: 'all 0.3s'
            }}
            onClick={() => navigate('/pomodoro')}
            title="Buka Pomodoro"
        >
            <i className={`bi ${getIcon()} me-1`}></i> {formatTime(timeLeft)}
        </div>
    );
}
