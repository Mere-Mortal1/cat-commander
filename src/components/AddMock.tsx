import { useState } from 'react';
import { MockTest } from '../types';

interface AddMockProps {
  onAdd: (mock: Omit<MockTest, 'id'>) => void;
}

export default function AddMock({ onAdd }: AddMockProps) {
  const [mockType, setMockType] = useState<'full' | 'sectional'>('full');

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    section: 'VARC',
    varcScore: '',
    dilrScore: '',
    qaScore: '',
    overallScore: '',
    percentile: '',
    sectionalScore: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const varcScore = parseFloat(formData.varcScore);
    const dilrScore = parseFloat(formData.dilrScore);
    const qaScore = parseFloat(formData.qaScore);
    const overallScore = parseFloat(formData.overallScore);
    const percentile = parseFloat(formData.percentile);

    if ([varcScore, dilrScore, qaScore, overallScore, percentile].some(n => isNaN(n) || !isFinite(n))) {
      return;
    }

    const mock: Omit<MockTest, 'id'> = {
      date: formData.date,
      varcScore: Math.max(0, Math.min(100, varcScore)),
      dilrScore: Math.max(0, Math.min(100, dilrScore)),
      qaScore: Math.max(0, Math.min(100, qaScore)),
      overallScore: Math.max(0, Math.min(300, overallScore)),
      percentile: Math.max(0, Math.min(100, percentile)),
    };

    onAdd(mock);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      section: 'VARC',
      varcScore: '',
      dilrScore: '',
      qaScore: '',
      overallScore: '',
      percentile: '',
      sectionalScore: '',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="card-gradient p-8 mb-8">
        <div className="mb-8">
          <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            Add Mock Test
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Record your mock test performance to track progress
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex gap-2">
  <button
    type="button"
    onClick={() => setMockType('full')}
    className={`px-4 py-2 rounded-lg ${
      mockType === 'full'
        ? 'bg-blue-600 text-white'
        : 'bg-gray-200 text-black'
    }`}
  >
    Full Mock
  </button>

  <button
    type="button"
    onClick={() => setMockType('sectional')}
    className={`px-4 py-2 rounded-lg ${
      mockType === 'sectional'
        ? 'bg-blue-600 text-white'
        : 'bg-gray-200 text-black'
    }`}
  >
    Sectional Mock
  </button>
</div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Date
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                VARC Score
              </label>
              <input
                type="number"
                name="varcScore"
                value={formData.varcScore}
                onChange={handleChange}
                required
                min="0"
                max="100"
                step="0.1"
                placeholder="e.g., 45"
                className="input-field"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                DILR Score
              </label>
              <input
                type="number"
                name="dilrScore"
                value={formData.dilrScore}
                onChange={handleChange}
                required
                min="0"
                max="100"
                step="0.1"
                placeholder="e.g., 52"
                className="input-field"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                QA Score
              </label>
              <input
                type="number"
                name="qaScore"
                value={formData.qaScore}
                onChange={handleChange}
                required
                min="0"
                max="100"
                step="0.1"
                placeholder="e.g., 38"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Overall Score
              </label>
              <input
                type="number"
                name="overallScore"
                value={formData.overallScore}
                onChange={handleChange}
                required
                min="0"
                max="300"
                step="0.1"
                placeholder="e.g., 135"
                className="input-field"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Percentile
              </label>
              <input
                type="number"
                name="percentile"
                value={formData.percentile}
                onChange={handleChange}
                required
                min="0"
                max="100"
                step="0.01"
                placeholder="e.g., 95.5"
                className="input-field"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-primary text-lg"
          >
            Add Mock Test
          </button>
        </form>
      </div>

      <div className="bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-2xl p-6 border border-primary-200/50 dark:border-primary-700/50">
        <h4 className="text-sm font-semibold text-primary-900 dark:text-primary-300 mb-4 flex items-center space-x-2">
          <span>💡</span>
          <span>Tips for accurate tracking</span>
        </h4>
        <ul className="text-sm text-primary-800 dark:text-primary-400 space-y-3">
          <li className="flex items-start space-x-2">
            <span className="text-primary-500 dark:text-primary-400 mt-1">•</span>
            <span>Enter scores as per the actual mock test format</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-primary-500 dark:text-primary-400 mt-1">•</span>
            <span>VARC, DILR, QA scores are usually out of 100 each</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-primary-500 dark:text-primary-400 mt-1">•</span>
            <span>Overall score is typically out of 300</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-primary-500 dark:text-primary-400 mt-1">•</span>
            <span>Percentile is your overall percentile rank</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
