import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css'; // Make sure this CSS is imported
import './DateRangePicker.css'
import { useEffect, useRef, useState } from 'react';



function DateRangePicker({ startDate, endDate, onStartDateChange, onEndDateChange }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const [tempStartDate, setTempStartDate] = useState(startDate);
    const [tempEndDate, setTempEndDate] = useState(endDate);


    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);


    // Handler to stop propagation when clicking on DatePicker inputs or calendar
    const handleDatePickerClick = (e) => {
        e.stopPropagation();
    };



    const handleStartDateTempChange = (date) => {
        setTempStartDate(date);
    };

    const handleEndDateTempChange = (date) => {
        setTempEndDate(date);
    };


    const clearDates = () => {
        onStartDateChange(null);
        onEndDateChange(null);
    };



    const applyFilters = () => {
        onStartDateChange(tempStartDate);
        onEndDateChange(tempEndDate);
        setIsOpen(false);
    };



    
    const formattedDateRange = () => {
        if (startDate && endDate) {
            return `${startDate.toLocaleDateString()} → ${endDate.toLocaleDateString()}`;
        } else if (startDate) {
            return `From ${startDate.toLocaleDateString()}`;
        } else if (endDate) {
            return `Until ${endDate.toLocaleDateString()}`;
        }
        return "Filter Date";
    };



    return (
            <div className="date-filter-container" ref={containerRef}>
            {/* Trigger Button */}
            <button
                className="date-filter-trigger"
                onClick={() => setIsOpen(prev => !prev)}
            >
                📅 {formattedDateRange()} {/* Display selected range */}
            </button>

            {/* Dropdown */}
            <div className={`date-filter-dropdown ${isOpen ? "open" : ""}`}>
                <div className="date-fields">
                    <div>
                        <label>Start Date</label>
                        <DatePicker
                            selected={tempStartDate} // Use temp state for input
                            onChange={handleStartDateTempChange} // Use temp handler
                            isClearable
                            dateFormat="yyyy-MM-dd"
                            placeholderText="Select start date"
                            className="custom-datepicker-input"
                            onClick={handleDatePickerClick}  
                            onFocus={handleDatePickerClick}
                        />
                    </div>

                    <div>
                        <label>End Date</label>
                        <DatePicker
                            selected={tempEndDate} // Use temp state for input
                            onChange={handleEndDateTempChange} // Use temp handler
                            isClearable
                            dateFormat="yyyy-MM-dd"
                            placeholderText="Select end date"
                            className="custom-datepicker-input"
                            onClick={handleDatePickerClick}  
                            onFocus={handleDatePickerClick}
                        />
                    </div>
                </div>

                <div className="date-actions">
                    <button className="clear-btn" onClick={clearDates}>
                        Clear
                    </button>
                    <button className="apply-btn" onClick={applyFilters}> {/* New Apply Button */}
                        Apply Filters
                    </button>
                </div>
            </div>
        </div>
    );
}

export default DateRangePicker;