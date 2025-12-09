'use client';

import { useState } from 'react';

export default function ThemeTest() {
  const [currentTheme, setCurrentTheme] = useState('light');

  const switchTheme = (theme: string) => {
    setCurrentTheme(theme);
    document.documentElement.setAttribute('data-theme', theme);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">DaisyUI Theme Test</h2>
        
        {/* Theme Switcher */}
        <div className="flex gap-2 mb-6">
          <button
            className="btn btn-sm"
            onClick={() => switchTheme('light')}
          >
            Light Theme
          </button>
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => switchTheme('dark')}
          >
            Dark Theme
          </button>
          <button
            className="btn btn-sm btn-accent"
            onClick={() => switchTheme('silk')}
          >
            Silk Theme
          </button>
        </div>
        
        <div className="text-sm text-base-content/70">
          Current theme: <span className="font-medium">{currentTheme}</span>
        </div>
      </div>

      {/* Component Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Buttons */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h3 className="card-title">Buttons</h3>
            <div className="space-y-2">
              <button className="btn btn-primary">Primary</button>
              <button className="btn btn-secondary">Secondary</button>
              <button className="btn btn-accent">Accent</button>
              <button className="btn btn-outline">Outline</button>
            </div>
          </div>
        </div>

        {/* Form Elements */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h3 className="card-title">Forms</h3>
            <div className="space-y-2">
              <input 
                type="text" 
                placeholder="Text input" 
                className="input input-bordered w-full" 
              />
              <select className="select select-bordered w-full">
                <option>Select option</option>
                <option>Option 1</option>
                <option>Option 2</option>
              </select>
              <div className="form-control">
                <label className="label cursor-pointer">
                  <span className="label-text">Checkbox</span> 
                  <input type="checkbox" className="checkbox" />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h3 className="card-title">Alerts</h3>
            <div className="space-y-2">
              <div className="alert alert-info">
                <span>Info alert</span>
              </div>
              <div className="alert alert-success">
                <span>Success alert</span>
              </div>
              <div className="alert alert-warning">
                <span>Warning alert</span>
              </div>
              <div className="alert alert-error">
                <span>Error alert</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress & Loading */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h3 className="card-title">Progress & Loading</h3>
            <div className="space-y-3">
              <progress className="progress progress-primary" value="70" max="100"></progress>
              <progress className="progress progress-secondary" value="40" max="100"></progress>
              <div className="loading loading-spinner loading-lg text-primary"></div>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h3 className="card-title">Badges</h3>
            <div className="space-y-2">
              <div className="badge badge-primary">Primary</div>
              <div className="badge badge-secondary">Secondary</div>
              <div className="badge badge-accent">Accent</div>
              <div className="badge badge-outline">Outline</div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="card bg-base-100 shadow-lg">
          <div className="card-body">
            <h3 className="card-title">Stats</h3>
            <div className="stats shadow">
              <div className="stat">
                <div className="stat-title">Total</div>
                <div className="stat-value text-primary">25.6K</div>
                <div className="stat-desc">21% more than last month</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Color Palette Display for Silk Theme */}
      {currentTheme === 'silk' && (
        <div className="mt-8 p-4 bg-base-100 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">Silk Theme Color Palette</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded mx-auto mb-2"></div>
              <div className="text-sm">Primary</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-secondary rounded mx-auto mb-2"></div>
              <div className="text-sm">Secondary</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-accent rounded mx-auto mb-2"></div>
              <div className="text-sm">Accent</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-neutral rounded mx-auto mb-2"></div>
              <div className="text-sm">Neutral</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-base-100 border rounded mx-auto mb-2"></div>
              <div className="text-sm">Base 100</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-base-200 rounded mx-auto mb-2"></div>
              <div className="text-sm">Base 200</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-base-300 rounded mx-auto mb-2"></div>
              <div className="text-sm">Base 300</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-info rounded mx-auto mb-2"></div>
              <div className="text-sm">Info</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}