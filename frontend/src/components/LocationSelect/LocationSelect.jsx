import React, { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';
import './LocationSelect.css';

const LocationSelect = ({ value, onChange, placeholder = "Search by Location", multiple = true }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [options, setOptions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValues, setSelectedValues] = useState(value || []);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (value) {
      setSelectedValues(Array.isArray(value) ? value : [value]);
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchLocations = async (term) => {
    if (term.length < 2) {
      setOptions([]);
      return;
    }

    try {
      const response = await api.post('/properties/localities/ajax', {
        action_type: 'get_locations',
        term: term
      });
      setOptions(response.data || []);
    } catch (error) {
      console.error('Error searching locations:', error);
      setOptions([]);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (searchTerm) {
        searchLocations(searchTerm);
      } else {
        setOptions([]);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const handleSelect = (option) => {
    let newValues;
    if (multiple) {
      if (selectedValues.find(v => v.id === option.id)) {
        newValues = selectedValues.filter(v => v.id !== option.id);
      } else {
        newValues = [...selectedValues, option];
      }
    } else {
      newValues = [option];
      setIsOpen(false);
    }
    setSelectedValues(newValues);
    onChange(multiple ? newValues : newValues[0]);
    setSearchTerm('');
  };

  const handleRemove = (id) => {
    const newValues = selectedValues.filter(v => v.id !== id);
    setSelectedValues(newValues);
    onChange(newValues);
  };

  return (
    <div className="location-select-wrapper" ref={wrapperRef}>
      <div className="location-select" onClick={() => setIsOpen(!isOpen)}>
        {selectedValues.length > 0 ? (
          <div className="selected-locations">
            {selectedValues.map((val) => (
              <span key={val.id} className="selected-tag">
                {val.text}
                {multiple && (
                  <button
                    type="button"
                    className="remove-tag"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(val.id);
                    }}
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
        ) : (
          <span className="placeholder">{placeholder}</span>
        )}
        <input
          ref={inputRef}
          type="text"
          className="location-input"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={selectedValues.length > 0 ? "Add more" : placeholder}
        />
        <span className="location-arrow">▼</span>
      </div>
      {isOpen && (
        <div className="location-dropdown">
          {options.length > 0 ? (
            <ul className="location-options">
              {options.map((option) => (
                <li
                  key={option.id}
                  className={`location-option ${selectedValues.find(v => v.id === option.id) ? 'selected' : ''}`}
                  onClick={() => handleSelect(option)}
                >
                  {option.text}
                </li>
              ))}
            </ul>
          ) : searchTerm.length >= 2 ? (
            <div className="location-no-results">No locations found</div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default LocationSelect;

