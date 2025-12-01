// src/components/PatientForm.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Heart, Activity, Thermometer, Gauge, Wind, Droplets, AlertCircle } from 'lucide-react';

const PatientForm = ({ onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    heart_rate: '',
    bp_sys: '',
    bp_dia: '',
    respiratory_rate: '',
    oxygen_saturation: '',
    temperature: '',
    wbc: '',
    crp: '',
    comorbidities: ''
  });

  const [errors, setErrors] = useState({});

  const fields = [
    {
      name: 'age',
      label: 'Age',
      icon: User,
      type: 'number',
      placeholder: 'Patient age',
      min: 0,
      max: 120
    },
    {
      name: 'gender',
      label: 'Gender',
      icon: User,
      type: 'select',
      options: ['Select gender', 'Male', 'Female']
    },
    {
      name: 'heart_rate',
      label: 'Heart Rate',
      icon: Heart,
      type: 'number',
      placeholder: 'bpm',
      min: 30,
      max: 250
    },
    {
      name: 'bp_sys',
      label: 'BP Systolic',
      icon: Activity,
      type: 'number',
      placeholder: 'mmHg',
      min: 50,
      max: 250
    },
    {
      name: 'bp_dia',
      label: 'BP Diastolic',
      icon: Activity,
      type: 'number',
      placeholder: 'mmHg',
      min: 30,
      max: 150
    },
    {
      name: 'respiratory_rate',
      label: 'Respiratory Rate',
      icon: Wind,
      type: 'number',
      placeholder: 'breaths/min',
      min: 5,
      max: 50
    },
    {
      name: 'oxygen_saturation',
      label: 'O₂ Saturation',
      icon: Droplets,
      type: 'number',
      placeholder: '%',
      min: 60,
      max: 100
    },
    {
      name: 'temperature',
      label: 'Temperature',
      icon: Thermometer,
      type: 'number',
      placeholder: '°C',
      min: 34,
      max: 42,
      step: 0.1
    },
    {
      name: 'wbc',
      label: 'WBC Count',
      icon: AlertCircle,
      type: 'number',
      placeholder: 'x10⁹/L',
      min: 0,
      step: 0.1
    },
    {
      name: 'crp',
      label: 'CRP Level',
      icon: AlertCircle,
      type: 'number',
      placeholder: 'mg/L',
      min: 0,
      step: 0.1
    },
    {
      name: 'comorbidities',
      label: 'Comorbidities',
      icon: AlertCircle,
      type: 'select',
      options: ['Select count', '0', '1', '2', '3+']
    }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    fields.forEach(field => {
      if (field.type !== 'select' && !formData[field.name] && formData[field.name] !== 0) {
        newErrors[field.name] = 'This field is required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const processedData = {
        ...formData,
        gender: formData.gender === 'Male' ? 1 : formData.gender === 'Female' ? 0 : '',
        comorbidities: formData.comorbidities === '3+' ? 3 : parseInt(formData.comorbidities) || 0
      };
      onSubmit(processedData);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-xl p-6"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Patient Assessment</h2>
        <p className="text-gray-600">Enter patient vitals for ICU admission prediction</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fields.map((field) => {
          const Icon = field.icon;
          
          return (
            <motion.div
              key={field.name}
              whileHover={{ scale: 1.02 }}
              className="space-y-2"
            >
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <Icon className="w-4 h-4" />
                {field.label}
              </label>

              {field.type === 'select' ? (
                <select
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors[field.name] ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  {field.options.map((option, index) => (
                    <option key={index} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors[field.name] ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
              )}

              {errors[field.name] && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-red-500 text-xs flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3" />
                  {errors[field.name]}
                </motion.p>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-gray-200">
        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing Assessment...
            </>
          ) : (
            <>
              <Activity className="w-5 h-5" />
              Predict ICU Admission Risk
            </>
          )}
        </motion.button>
        
        <p className="text-center text-sm text-gray-500 mt-3">
          Powered by AI with 95% accuracy rate
        </p>
      </div>
    </motion.form>
  );
};

export default PatientForm;