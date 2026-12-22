
import { useEffect, useState } from "react";

import { jsPDF } from "jspdf";
import "./PassengerDashboard.css";

function PassengerDashboard() {
    // =====================================================
    // LOGGED-IN USER
    // =====================================================

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("bookride_user"));
        } catch (error) {
            return null;
        }
    });

    // =====================================================
    // ACTIVE PAGE
    // =====================================================

    const [activePage, setActivePage] = useState("home");

    // =====================================================
    // SEARCH TRIPS
    // =====================================================

    const [provinces, setProvinces] = useState([]);

    const [originProvinceId, setOriginProvinceId] = useState("");
    const [destinationProvinceId, setDestinationProvinceId] = useState("");

    const [originDistricts, setOriginDistricts] = useState([]);
    const [destinationDistricts, setDestinationDistricts] = useState([]);

    const [originDistrictId, setOriginDistrictId] = useState("");
    const [destinationDistrictId, setDestinationDistrictId] = useState("");

    const [travelDate, setTravelDate] = useState("");

    const [trips, setTrips] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchMessage, setSearchMessage] = useState("");
    const [searchError, setSearchError] = useState("");

    const [availableTrips, setAvailableTrips] = useState([]);
    const [tripsLoading, setTripsLoading] = useState(false);
    const [tripsError, setTripsError] = useState("");

    // =====================================================
    // SELECTED TRIP
    // =====================================================

    const [selectedTrip, setSelectedTrip] = useState(null);

    // =====================================================
    // SEAT SELECTION
    // =====================================================

    const [seats, setSeats] = useState([]);
    const [selectedSeat, setSelectedSeat] = useState(null);

    const [seatsLoading, setSeatsLoading] = useState(false);
    const [seatsError, setSeatsError] = useState("");

    // =====================================================
    // BOOKING
    // =====================================================

    const [bookings, setBookings] = useState([]);
    const [bookingsLoading, setBookingsLoading] = useState(false);
    const [bookingsError, setBookingsError] = useState("");
    const [selectedBooking, setSelectedBooking] = useState(null);

    const [bookingMessage, setBookingMessage] = useState("");
    const [bookingError, setBookingError] = useState("");
    const [bookingLoading, setBookingLoading] = useState(false);

    // =====================================================
    // PAYMENTS
    // =====================================================

    const [payments, setPayments] = useState([]);

    const [selectedPaymentBooking, setSelectedPaymentBooking] =
        useState(null);

    const [paymentMethod, setPaymentMethod] =
        useState("mobile_money");

    const [paymentPhone, setPaymentPhone] = useState("");

    const [cardNumber, setCardNumber] = useState("");
    const [cardName, setCardName] = useState("");
    const [cardExpiry, setCardExpiry] = useState("");
    const [cardCvv, setCardCvv] = useState("");

    const [bankName, setBankName] = useState("");
    const [bankReference, setBankReference] = useState("");

    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentMessage, setPaymentMessage] = useState("");
    const [paymentError, setPaymentError] = useState("");

    // =====================================================
    // GET USER NAME
    // =====================================================

    const getUserName = () => {
        if (!user) {
            return "Passenger";
        }

        if (user.first_name || user.last_name) {
            return `${user.first_name || ""} ${
                user.last_name || ""
            }`.trim();
        }

        if (user.name) {
            return user.name;
        }

        return "Passenger";
    };

    const getUserInitials = () => {
        const name = getUserName();

        const parts = name.split(" ").filter(Boolean);

        if (parts.length === 1) {
            return parts[0].charAt(0).toUpperCase();
        }

        return (
            parts[0].charAt(0) +
            parts[parts.length - 1].charAt(0)
        ).toUpperCase();
    };

    // =====================================================
    // LOAD AVAILABLE TRIPS
    // =====================================================

    const loadAvailableTrips = async () => {
        try {
            setTripsLoading(true);
            setTripsError("");

            const response = await fetch(
                "http://localhost:5000/api/trips"
            );

            if (!response.ok) {
                throw new Error(
                    "Failed to load available trips."
                );
            }

            const data = await response.json();

            setAvailableTrips(
                Array.isArray(data)
                    ? data.filter(
                          (trip) => trip.status === "scheduled"
                      )
                    : []
            );
        } catch (error) {
            console.error(
                "Available trips error:",
                error
            );

            setTripsError(
                "Unable to load available trips."
            );
        } finally {
            setTripsLoading(false);
        }
    };

    // =====================================================
    // LOAD PROVINCES
    // =====================================================

    useEffect(() => {
        const fetchProvinces = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/provinces"
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                            "Failed to load provinces."
                    );
                }

                setProvinces(
                    Array.isArray(data)
                        ? data
                        : Array.isArray(data.provinces)
                        ? data.provinces
                        : []
                );
            } catch (error) {
                console.error(
                    "Error loading provinces:",
                    error
                );
            }
        };

        fetchProvinces();
    }, []);

    // =====================================================
    // LOAD AVAILABLE TRIPS WHEN PAGE OPENS
    // =====================================================

    useEffect(() => {
        if (activePage === "available") {
            loadAvailableTrips();
        }
    }, [activePage]);

    // =====================================================
    // LOAD ORIGIN DISTRICTS
    // =====================================================

    useEffect(() => {
        const fetchOriginDistricts = async () => {
            if (!originProvinceId) {
                setOriginDistricts([]);
                setOriginDistrictId("");
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:5000/api/districts/province/${originProvinceId}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                            "Failed to load districts."
                    );
                }

                const districtData = Array.isArray(data)
                    ? data
                    : Array.isArray(data.districts)
                    ? data.districts
                    : [];

                setOriginDistricts(districtData);
                setOriginDistrictId("");
            } catch (error) {
                console.error(
                    "Error loading origin districts:",
                    error
                );

                setOriginDistricts([]);
            }
        };

        fetchOriginDistricts();
    }, [originProvinceId]);

    // =====================================================
    // LOAD DESTINATION DISTRICTS
    // =====================================================

    useEffect(() => {
        const fetchDestinationDistricts = async () => {
            if (!destinationProvinceId) {
                setDestinationDistricts([]);
                setDestinationDistrictId("");
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:5000/api/districts/province/${destinationProvinceId}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                            "Failed to load districts."
                    );
                }

                const districtData = Array.isArray(data)
                    ? data
                    : Array.isArray(data.districts)
                    ? data.districts
                    : [];

                setDestinationDistricts(districtData);
                setDestinationDistrictId("");
            } catch (error) {
                console.error(
                    "Error loading destination districts:",
                    error
                );

                setDestinationDistricts([]);
            }
        };

        fetchDestinationDistricts();
    }, [destinationProvinceId]);

    // =====================================================
    // SEARCH TRIPS
    // =====================================================

    const handleSearchTrips = async (event) => {
        event.preventDefault();

        setSearchMessage("");
        setSearchError("");
        setTrips([]);
        setSelectedTrip(null);
        setSeats([]);
        setSelectedSeat(null);
        setBookingMessage("");
        setBookingError("");

        if (!originProvinceId) {
            setSearchError(
                "Please select the departure province."
            );
            return;
        }

        if (!originDistrictId) {
            setSearchError(
                "Please select the departure district."
            );
            return;
        }

        if (!destinationProvinceId) {
            setSearchError(
                "Please select the destination province."
            );
            return;
        }

        if (!destinationDistrictId) {
            setSearchError(
                "Please select the destination district."
            );
            return;
        }

        if (!travelDate) {
            setSearchError(
                "Please select your travel date."
            );
            return;
        }

        if (
            String(originDistrictId) ===
            String(destinationDistrictId)
        ) {
            setSearchError(
                "Departure and destination districts cannot be the same."
            );
            return;
        }

        try {
            setSearchLoading(true);

            const url =
                `http://localhost:5000/api/trips/search` +
                `?origin_district_id=${originDistrictId}` +
                `&destination_district_id=${destinationDistrictId}` +
                `&travel_date=${travelDate}`;

            const response = await fetch(url);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Failed to search trips."
                );
            }

            const tripData = Array.isArray(data)
                ? data
                : Array.isArray(data.trips)
                ? data.trips
                : [];

            setTrips(tripData);

            if (tripData.length === 0) {
                setSearchMessage(
                    "No trips are available for your selected route and date. Please try another date or route."
                );
            } else {
                setSearchMessage(
                    `${tripData.length} trip${
                        tripData.length === 1 ? "" : "s"
                    } found.`
                );
            }
        } catch (error) {
            console.error(
                "Error searching trips:",
                error
            );

            setSearchError(
                error.message ||
                    "Unable to search for trips."
            );
        } finally {
            setSearchLoading(false);
        }
    };

    // =====================================================
    // LOAD SEATS FOR SELECTED TRIP
    // =====================================================

    const loadSeatsForTrip = async (trip) => {
        if (!trip || !trip.id) {
            setSeats([]);
            setSeatsError(
                "This trip does not have a valid trip ID."
            );
            return;
        }

        try {
            setSeatsLoading(true);
            setSeatsError("");
            setSeats([]);
            setSelectedSeat(null);

            console.log(
                "================================="
            );
            console.log("LOADING SEATS FOR TRIP");
            console.log("Trip ID:", trip.id);
            console.log(
                "================================="
            );

            const response = await fetch(
                `http://localhost:5000/api/trips/${trip.id}/seats`
            );

            const data = await response.json();

            console.log(
                "Seat API status:",
                response.status
            );

            console.log(
                "Seat API response:",
                data
            );

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Failed to load seats for this trip."
                );
            }

            const seatData = Array.isArray(data)
                ? data
                : Array.isArray(data.seats)
                ? data.seats
                : [];

            console.log(
                "Seats received:",
                seatData.length
            );

            setSeats(seatData);

            if (seatData.length === 0) {
                setSeatsError(
                    "No seats are available for this trip."
                );
            }
        } catch (error) {
            console.error(
                "Error loading seats:",
                error
            );

            setSeats([]);
            setSeatsError(
                error.message ||
                    "Unable to load seats for this trip."
            );
        } finally {
            setSeatsLoading(false);
        }
    };

    // =====================================================
    // SELECT TRIP
    // =====================================================

    const handleSelectTrip = async (trip) => {
        console.log("Selected trip:", trip);

        setSelectedTrip(trip);
        setSelectedSeat(null);
        setSeats([]);
        setSeatsError("");
        setBookingMessage("");
        setBookingError("");

        await loadSeatsForTrip(trip);
    };

    // =====================================================
    // CHECK SEAT AVAILABILITY
    // =====================================================

    const isSeatAvailable = (seat) => {
        if (!seat) {
            return false;
        }

        const status = String(
            seat.status || ""
        ).toLowerCase();

        if (
            status === "booked" ||
            status === "reserved" ||
            status === "occupied" ||
            status === "unavailable"
        ) {
            return false;
        }

        if (seat.is_available === false) {
            return false;
        }

        if (seat.available === false) {
            return false;
        }

        return true;
    };

    // =====================================================
    // SELECT SEAT
    // =====================================================

    const handleSelectSeat = (seat) => {
        console.log(
            "================================="
        );
        console.log("SELECTED SEAT:");
        console.log("Seat object:", seat);
        console.log(
            "Trip Seat ID:",
            seat?.trip_seat_id
        );
        console.log(
            "Seat ID:",
            seat?.seat_id
        );
        console.log(
            "Seat Number:",
            seat?.seat_number
        );
        console.log(
            "Status:",
            seat?.status
        );
        console.log(
            "================================="
        );

        if (!seat) {
            setBookingError(
                "Please select a valid seat."
            );
            return;
        }

        if (!isSeatAvailable(seat)) {
            setBookingError(
                "This seat is no longer available. Please select another seat."
            );
            return;
        }

        const tripSeatId = Number(
            seat.trip_seat_id
        );

        if (
            !Number.isInteger(tripSeatId) ||
            tripSeatId <= 0
        ) {
            setBookingError(
                "This seat does not have a valid trip seat ID."
            );
            return;
        }

        setSelectedSeat(seat);
        setBookingMessage("");
        setBookingError("");

        console.log(
            "Seat selected successfully:",
            seat.seat_number
        );
    };

    // =====================================================
    // BOOK SELECTED SEAT
    // =====================================================

    const handleBooking = async () => {
        if (!user) {
            setBookingError(
                "You must be logged in to book a trip."
            );
            return;
        }

        if (!selectedTrip) {
            setBookingError(
                "Please select a trip."
            );
            return;
        }

        if (!selectedSeat) {
            setBookingError(
                "Please select a seat."
            );
            return;
        }

        const userId = Number(user.id);
        const tripId = Number(selectedTrip.id);

        const tripSeatId = Number(
            selectedSeat.trip_seat_id
        );

        const seatId = Number(
            selectedSeat.seat_id
        );

        if (
            !Number.isInteger(userId) ||
            userId <= 0
        ) {
            setBookingError(
                "Invalid user ID."
            );
            return;
        }

        if (
            !Number.isInteger(tripId) ||
            tripId <= 0
        ) {
            setBookingError(
                "Invalid trip ID."
            );
            return;
        }

        if (
            !Number.isInteger(tripSeatId) ||
            tripSeatId <= 0
        ) {
            setBookingError(
                "Invalid trip seat. Please select the seat again."
            );
            return;
        }

        const bookingData = {
            user_id: userId,
            trip_id: tripId,
            seat_id:
                Number.isInteger(seatId) &&
                seatId > 0
                    ? seatId
                    : null,
            trip_seat_id: tripSeatId
        };

        console.log(
            "================================="
        );
        console.log("CREATING BOOKING");
        console.log(
            "Booking data:",
            bookingData
        );
        console.log(
            "Selected seat:",
            selectedSeat
        );
        console.log(
            "================================="
        );

        setBookingLoading(true);
        setBookingMessage("");
        setBookingError("");

        try {
            const response = await fetch(
                "http://localhost:5000/api/bookings",
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json"
                    },
                    body: JSON.stringify(
                        bookingData
                    )
                }
            );

            const data =
                await response.json();

            console.log(
                "BOOKING RESPONSE:",
                data
            );

            if (!response.ok) {
                throw new Error(
                    data.message ||
                        "Failed to create booking."
                );
            }

            setBookingMessage(
                data.message ||
                    "Booking created successfully."
            );

            // Refresh bookings immediately
            await loadBookings();

            // Remove the selected seat from the
            // currently displayed available seats
            setSeats((currentSeats) =>
                currentSeats.map((seat) =>
                    Number(
                        seat.trip_seat_id
                    ) === tripSeatId
                        ? {
                              ...seat,
                              status: "booked"
                          }
                        : seat
                )
            );

            setSelectedSeat(null);
        } catch (error) {
            console.error(
                "BOOKING ERROR:",
                error
            );

            setBookingError(
                error.message ||
                    "Failed to create booking."
            );
        } finally {
            setBookingLoading(false);
        }
    };

    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {
        if (!date) {
            return "Not available";
        }

        try {
            return new Date(
                date
            ).toLocaleDateString(
                "en-GB",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            );
        } catch (error) {
            return date;
        }
    };

    // =====================================================
    // FORMAT TIME
    // =====================================================

    const formatTime = (time) => {
        if (!time) {
            return "Not available";
        }

        const value = String(time);

        if (value.length >= 5) {
            return value.substring(0, 5);
        }

        return value;
    };

    // =====================================================
    // GET TRIP VALUES SAFELY
    // =====================================================

    const getOrigin = (trip) => {
        return (
            trip?.origin ||
            trip?.origin_name ||
            trip?.origin_district_name ||
            trip?.origin_district ||
            "Unknown"
        );
    };

    const getDestination = (trip) => {
        return (
            trip?.destination ||
            trip?.destination_name ||
            trip?.destination_district_name ||
            trip?.destination_district ||
            "Unknown"
        );
    };

    const getVehicle = (trip) => {
        if (trip?.vehicle) {
            if (
                typeof trip.vehicle ===
                "string"
            ) {
                return trip.vehicle;
            }

            return (
                trip.vehicle
                    .vehicle_number ||
                trip.vehicle
                    .registration_number ||
                trip.vehicle.number ||
                "Vehicle"
            );
        }

        return (
            trip?.vehicle_number ||
            trip?.registration_number ||
            "Vehicle"
        );
    };

    const getPrice = (trip) => {
        const price =
            trip?.price ??
            trip?.amount ??
            0;

        return Number(
            price
        ).toLocaleString();
    };

    // =====================================================
    // LOAD PASSENGER BOOKINGS AND PAYMENTS
    // =====================================================

    const loadBookings = async () => {
        if (!user?.id) {
            setBookings([]);
            setPayments([]);
            return;
        }

        setBookingsLoading(true);
        setBookingsError("");

        try {
            const bookingsResponse =
                await fetch(
                    `http://localhost:5000/api/bookings/user/${user.id}`
                );

            const bookingsData =
                await bookingsResponse.json();

            if (!bookingsResponse.ok) {
                throw new Error(
                    bookingsData.message ||
                        "Failed to load bookings"
                );
            }

            const loadedBookings =
                Array.isArray(
                    bookingsData
                )
                    ? bookingsData
                    : bookingsData.bookings ||
                      [];

            const paymentsResponse =
                await fetch(
                    `http://localhost:5000/api/payments/user/${user.id}`
                );

            const paymentsData =
                await paymentsResponse.json();

            if (!paymentsResponse.ok) {
                throw new Error(
                    paymentsData.message ||
                        "Failed to load payments"
                );
            }

            const loadedPayments =
                Array.isArray(
                    paymentsData
                )
                    ? paymentsData
                    : paymentsData.payments ||
                      [];

            setBookings(
                loadedBookings
            );

            setPayments(
                loadedPayments
            );

            console.log(
                "BOOKINGS:",
                loadedBookings
            );

            console.log(
                "PAYMENTS:",
                loadedPayments
            );
        } catch (error) {
            console.error(
                "Load bookings/payments error:",
                error
            );

            setBookingsError(
                error.message ||
                    "Unable to load your bookings and payments."
            );
        } finally {
            setBookingsLoading(false);
        }
    };

    // =====================================================
    // LOAD BOOKINGS AND PAYMENTS WHEN OPENED
    // =====================================================

       useEffect(() => {
    if (
        (
            activePage === "bookings" ||
            activePage === "payments" ||
            activePage === "tickets"
        ) &&
        user?.id
    ) {
        loadBookings();
    }
}, [activePage, user?.id]);

    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        localStorage.removeItem(
            "bookride_user"
        );

        window.location.href = "/login";
    };

    // =====================================================
    // PAGE TITLES
    // =====================================================

    const getPageTitle = () => {
        switch (activePage) {
            case "home":
                return "Passenger Dashboard";

            case "search":
                return "Search Trips";

            case "available":
                return "Available Trips";

            case "bookings":
                return "My Bookings";

            case "payments":
                return "Payments";

            case "tickets":
                return "Tickets";

            case "profile":
                return "My Profile";

            default:
                return "Passenger Dashboard";
        }
    };

    // =====================================================
    // SEAT SELECTION
    // =====================================================

    const renderSeatSelection = () => {
        if (!selectedTrip) {
            return null;
        }

        return (
            <div
                className="dashboard-card"
                style={{
                    marginTop: "24px",
                    minHeight: "auto"
                }}
            >
                <div className="card-header">
                    <div>
                        <h3>
                            💺 Select Your Seat
                        </h3>

                        <p>
                            Choose an available
                            seat for your
                            journey.
                        </p>
                    </div>

                    <div className="card-header-icon">
                        💺
                    </div>
                </div>

                <div
                    style={{
                        marginTop: "20px",
                        padding: "16px",
                        borderRadius: "10px",
                        background:
                            "#f5f8f6",
                        border:
                            "1px solid #e3ebe5"
                    }}
                >
                    <strong
                        style={{
                            color: "#26332b",
                            fontSize: "14px"
                        }}
                    >
                        {getOrigin(
                            selectedTrip
                        )}
                        {" → "}
                        {getDestination(
                            selectedTrip
                        )}
                    </strong>

                    <div
                        style={{
                            marginTop: "8px",
                            color: "#7c8981",
                            fontSize: "12px"
                        }}
                    >
                        📅{" "}
                        {formatDate(
                            selectedTrip.travel_date
                        )}
                        {" • "}
                        🕐{" "}
                        {formatTime(
                            selectedTrip.departure_time
                        )}
                        {" → "}
                        {formatTime(
                            selectedTrip.arrival_time
                        )}
                    </div>
                </div>

                {seatsLoading && (
                    <div
                        className="empty-state"
                        style={{
                            marginTop: "15px"
                        }}
                    >
                        <div className="empty-icon">
                            💺
                        </div>

                        <h4>
                            Loading seats...
                        </h4>

                        <p>
                            Please wait while
                            available seats are
                            loaded.
                        </p>
                    </div>
                )}

                {seatsError &&
                    !seatsLoading && (
                        <div
                            style={{
                                marginTop:
                                    "18px",
                                padding:
                                    "13px 15px",
                                borderRadius:
                                    "8px",
                                background:
                                    "#fff8e8",
                                border:
                                    "1px solid #f1dfad",
                                color:
                                    "#8a6500",
                                fontSize:
                                    "12px"
                            }}
                        >
                            {seatsError}
                        </div>
                    )}

                {!seatsLoading &&
                    seats.length > 0 && (
                        <div
                            style={{
                                marginTop:
                                    "24px"
                            }}
                        >
                            <div
                                style={{
                                    display:
                                        "grid",
                                    gridTemplateColumns:
                                        "repeat(5, minmax(55px, 1fr))",
                                    gap: "12px",
                                    maxWidth:
                                        "550px",
                                    margin:
                                        "0 auto"
                                }}
                            >
                                {seats.map(
                                    (seat) => {
                                        const available =
                                            isSeatAvailable(
                                                seat
                                            );

                                        const selected =
                                            Number(
                                                selectedSeat?.trip_seat_id
                                            ) ===
                                            Number(
                                                seat.trip_seat_id
                                            );

                                        return (
                                            <button
                                                key={
                                                    seat.trip_seat_id ||
                                                    seat.seat_id ||
                                                    seat.id
                                                }
                                                type="button"
                                                disabled={
                                                    !available ||
                                                    bookingLoading
                                                }
                                                onClick={() =>
                                                    handleSelectSeat(
                                                        seat
                                                    )
                                                }
                                                style={{
                                                    cursor:
                                                        available &&
                                                        !bookingLoading
                                                            ? "pointer"
                                                            : "not-allowed",

                                                    opacity:
                                                        available
                                                            ? 1
                                                            : 0.5,

                                                    border:
                                                        selected
                                                            ? "2px solid #16803c"
                                                            : "1px solid #dce5df",

                                                    background:
                                                        selected
                                                            ? "#eaf7ee"
                                                            : "#ffffff",

                                                    padding:
                                                        "12px",

                                                    borderRadius:
                                                        "8px",

                                                    fontWeight:
                                                        "700",

                                                    minHeight:
                                                        "45px"
                                                }}
                                            >
                                                {seat.seat_number ||
                                                    seat.number ||
                                                    `Seat ${
                                                        seat.seat_id ||
                                                        seat.id
                                                    }`}
                                            </button>
                                        );
                                    }
                                )}
                            </div>

                            <div
                                style={{
                                    display:
                                        "flex",
                                    justifyContent:
                                        "center",
                                    gap: "22px",
                                    marginTop:
                                        "22px",
                                    flexWrap:
                                        "wrap",
                                    fontSize:
                                        "11px",
                                    color:
                                        "#6d796f"
                                }}
                            >
                                <span>
                                    🟩
                                    Available
                                </span>

                                <span>
                                    🟢
                                    Selected
                                </span>

                                <span>
                                    ⬜
                                    Unavailable
                                </span>
                            </div>
                        </div>
                    )}

                {!seatsLoading &&
                    !seatsError &&
                    seats.length === 0 && (
                        <div
                            className="empty-state"
                            style={{
                                marginTop:
                                    "15px"
                            }}
                        >
                            <div className="empty-icon">
                                💺
                            </div>

                            <h4>
                                Seat selection
                            </h4>

                            <p>
                                Seat information
                                for this trip
                                has not been
                                loaded yet.
                            </p>
                        </div>
                    )}

                {selectedSeat && (
                    <div
                        style={{
                            marginTop:
                                "24px",
                            padding: "18px",
                            borderRadius:
                                "10px",
                            background:
                                "#eef8f1",
                            border:
                                "1px solid #d5eadb"
                        }}
                    >
                        <div
                            style={{
                                display:
                                    "flex",
                                justifyContent:
                                    "space-between",
                                alignItems:
                                    "center",
                                gap: "15px",
                                flexWrap:
                                    "wrap"
                            }}
                        >
                            <div>
                                <span
                                    style={{
                                        display:
                                            "block",
                                        color:
                                            "#7c8981",
                                        fontSize:
                                            "11px"
                                    }}
                                >
                                    SELECTED
                                    SEAT
                                </span>

                                <strong
                                    style={{
                                        display:
                                            "block",
                                        marginTop:
                                            "5px",
                                        color:
                                            "#0b5d2a",
                                        fontSize:
                                            "18px"
                                    }}
                                >
                                    {selectedSeat.seat_number ||
                                        selectedSeat.number ||
                                        `Seat ${
                                            selectedSeat.seat_id ||
                                            selectedSeat.id
                                        }`}
                                </strong>
                            </div>

                            <div>
                                <span
                                    style={{
                                        display:
                                            "block",
                                        color:
                                            "#7c8981",
                                        fontSize:
                                            "11px"
                                    }}
                                >
                                    TOTAL
                                    AMOUNT
                                </span>

                                <strong
                                    style={{
                                        display:
                                            "block",
                                        marginTop:
                                            "5px",
                                        color:
                                            "#0b5d2a",
                                        fontSize:
                                            "18px"
                                    }}
                                >
                                    {getPrice(
                                        selectedTrip
                                    )}{" "}
                                    RWF
                                </strong>
                            </div>
                        </div>

                        {bookingError && (
                            <div
                                style={{
                                    marginTop:
                                        "14px",
                                    color:
                                        "#b42318",
                                    fontSize:
                                        "12px"
                                }}
                            >
                                {bookingError}
                            </div>
                        )}

                        {bookingMessage && (
                            <div
                                style={{
                                    marginTop:
                                        "14px",
                                    color:
                                        "#0b5d2a",
                                    fontSize:
                                        "12px",
                                    fontWeight:
                                        "600"
                                }}
                            >
                                {bookingMessage}
                            </div>
                        )}

                        <button
                            type="button"
                            className="primary-button"
                            disabled={
                                bookingLoading
                            }
                            onClick={
                                handleBooking
                            }
                            style={{
                                marginTop:
                                    "15px"
                            }}
                        >
                            {bookingLoading
                                ? "CREATING BOOKING..."
                                : "CONTINUE WITH BOOKING"}
                        </button>
                    </div>
                )}
            </div>
        );
    };

    // =====================================================
    // RENDER HOME
    // =====================================================

    const renderHome = () => {
        return (
            <div className="dashboard-content">
                <section className="welcome-section">
                    <div>
                        <p className="welcome-label">
                            WELCOME BACK
                        </p>

                        <h2>
                            Hello,{" "}
                            {getUserName()}
                        </h2>

                        <p>
                            Find your next
                            journey, book your
                            seat and manage your
                            transport bookings
                            easily with
                            BookRide.
                        </p>
                    </div>

                    <div className="welcome-icon">
                        🚌
                    </div>
                </section>

                <div className="dashboard-card journey-overview-card">
                    <div className="card-header">
                        <div>
                            <h3>
                                Your BookRide
                                Journey
                            </h3>

                            <p>
                                Everything you
                                need for a smooth
                                and convenient
                                trip.
                            </p>
                        </div>

                        <div className="card-header-icon">
                            🚌
                        </div>
                    </div>

                    <div className="journey-steps">
                        <div className="journey-step">
                            <div className="journey-step-icon">
                                01
                            </div>

                            <div>
                                <h4>
                                    Find a Trip
                                </h4>

                                <p>
                                    Search for
                                    available
                                    transport by
                                    route and
                                    travel date.
                                </p>
                            </div>
                        </div>

                        <div className="journey-step">
                            <div className="journey-step-icon">
                                02
                            </div>

                            <div>
                                <h4>
                                    Choose Your
                                    Seat
                                </h4>

                                <p>
                                    Select an
                                    available
                                    seat that
                                    suits your
                                    journey.
                                </p>
                            </div>
                        </div>

                        <div className="journey-step">
                            <div className="journey-step-icon">
                                03
                            </div>

                            <div>
                                <h4>
                                    Complete
                                    Your Booking
                                </h4>

                                <p>
                                    Confirm your
                                    booking,
                                    complete
                                    payment and
                                    receive your
                                    ticket.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="dashboard-grid">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <div>
                                <h3>
                                    Plan Your
                                    Journey
                                </h3>

                                <p>
                                    Ready to
                                    travel?
                                    Start by
                                    finding a
                                    suitable
                                    trip.
                                </p>
                            </div>

                            <div className="card-header-icon">
                                🗺️
                            </div>
                        </div>

                        <div className="empty-state">
                            <div className="empty-icon">
                                🚌
                            </div>

                            <h4>
                                Find your next
                                destination
                            </h4>

                            <p>
                                Search available
                                routes, compare
                                departure times
                                and choose the
                                trip that works
                                best for you.
                            </p>

                            <button
                                className="primary-button"
                                type="button"
                                onClick={() =>
                                    setActivePage(
                                        "search"
                                    )
                                }
                                style={{
                                    marginTop:
                                        "20px"
                                }}
                            >
                                FIND A TRIP
                            </button>
                        </div>
                    </div>

                    <div className="dashboard-card">
                        <div className="card-header">
                            <div>
                                <h3>
                                    Travel With
                                    Confidence
                                </h3>

                                <p>
                                    Keep your
                                    journey
                                    organized
                                    with
                                    BookRide.
                                </p>
                            </div>

                            <div className="card-header-icon">
                                ✓
                            </div>
                        </div>

                        <div className="empty-state">
                            <div className="empty-icon">
                                🎟️
                            </div>

                            <h4>
                                Your travel
                                information
                                in one place
                            </h4>

                            <p>
                                After booking,
                                you can manage
                                your bookings,
                                payments and
                                digital tickets
                                from the
                                navigation
                                menu.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // =====================================================
    // RENDER SEARCH TRIPS
    // =====================================================

    const renderSearchTrips = () => {
        return (
            <div className="dashboard-content">
                <div
                    className="dashboard-card"
                    style={{
                        minHeight: "auto"
                    }}
                >
                    <div className="card-header">
                        <div>
                            <h3>
                                🔎 Find Your Trip
                            </h3>

                            <p>
                                Search available
                                buses by route
                                and date.
                            </p>
                        </div>

                        <div className="card-header-icon">
                            🔎
                        </div>
                    </div>

                    <form
                        onSubmit={
                            handleSearchTrips
                        }
                        style={{
                            marginTop: "28px"
                        }}
                    >
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "1fr 1fr",
                                gap: "28px"
                            }}
                        >
                            <div>
                                <h4
                                    style={{
                                        margin:
                                            "0 0 14px",
                                        color:
                                            "#26332b",
                                        fontSize:
                                            "12px",
                                        letterSpacing:
                                            "0.8px"
                                    }}
                                >
                                    FROM
                                </h4>

                                <div
                                    style={{
                                        display:
                                            "grid",
                                        gap: "12px"
                                    }}
                                >
                                    <div className="search-field">
                                        <label>
                                            Province
                                        </label>

                                        <select
                                            value={
                                                originProvinceId
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                setOriginProvinceId(
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            style={{
                                                width:
                                                    "100%",
                                                border:
                                                    "none",
                                                outline:
                                                    "none",
                                                background:
                                                    "transparent",
                                                color:
                                                    "#39453e",
                                                fontSize:
                                                    "12px"
                                            }}
                                        >
                                            <option value="">
                                                Select
                                                province
                                            </option>

                                            {provinces.map(
                                                (
                                                    province
                                                ) => (
                                                    <option
                                                        key={
                                                            province.id
                                                        }
                                                        value={
                                                            province.id
                                                        }
                                                    >
                                                        {province.name ||
                                                            province.province_name}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </div>

                                    <div className="search-field">
                                        <label>
                                            District
                                        </label>

                                        <select
                                            value={
                                                originDistrictId
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                setOriginDistrictId(
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            disabled={
                                                !originProvinceId
                                            }
                                            style={{
                                                width:
                                                    "100%",
                                                border:
                                                    "none",
                                                outline:
                                                    "none",
                                                background:
                                                    "transparent",
                                                color:
                                                    "#39453e",
                                                fontSize:
                                                    "12px"
                                            }}
                                        >
                                            <option value="">
                                                Select
                                                district
                                            </option>

                                            {originDistricts.map(
                                                (
                                                    district
                                                ) => (
                                                    <option
                                                        key={
                                                            district.id
                                                        }
                                                        value={
                                                            district.id
                                                        }
                                                    >
                                                        {district.name ||
                                                            district.district_name}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4
                                    style={{
                                        margin:
                                            "0 0 14px",
                                        color:
                                            "#26332b",
                                        fontSize:
                                            "12px",
                                        letterSpacing:
                                            "0.8px"
                                    }}
                                >
                                    TO
                                </h4>

                                <div
                                    style={{
                                        display:
                                            "grid",
                                        gap: "12px"
                                    }}
                                >
                                    <div className="search-field">
                                        <label>
                                            Province
                                        </label>

                                        <select
                                            value={
                                                destinationProvinceId
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                setDestinationProvinceId(
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            style={{
                                                width:
                                                    "100%",
                                                border:
                                                    "none",
                                                outline:
                                                    "none",
                                                background:
                                                    "transparent",
                                                color:
                                                    "#39453e",
                                                fontSize:
                                                    "12px"
                                            }}
                                        >
                                            <option value="">
                                                Select
                                                province
                                            </option>

                                            {provinces.map(
                                                (
                                                    province
                                                ) => (
                                                    <option
                                                        key={
                                                            province.id
                                                        }
                                                        value={
                                                            province.id
                                                        }
                                                    >
                                                        {province.name ||
                                                            province.province_name}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </div>

                                    <div className="search-field">
                                        <label>
                                            District
                                        </label>

                                        <select
                                            value={
                                                destinationDistrictId
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                setDestinationDistrictId(
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            disabled={
                                                !destinationProvinceId
                                            }
                                            style={{
                                                width:
                                                    "100%",
                                                border:
                                                    "none",
                                                outline:
                                                    "none",
                                                background:
                                                    "transparent",
                                                color:
                                                    "#39453e",
                                                fontSize:
                                                    "12px"
                                            }}
                                        >
                                            <option value="">
                                                Select
                                                district
                                            </option>

                                            {destinationDistricts.map(
                                                (
                                                    district
                                                ) => (
                                                    <option
                                                        key={
                                                            district.id
                                                        }
                                                        value={
                                                            district.id
                                                        }
                                                    >
                                                        {district.name ||
                                                            district.district_name}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                marginTop:
                                    "24px",
                                maxWidth:
                                    "500px"
                            }}
                        >
                            <h4
                                style={{
                                    margin:
                                        "0 0 14px",
                                    color:
                                        "#26332b",
                                    fontSize:
                                        "12px",
                                    letterSpacing:
                                        "0.8px"
                                }}
                            >
                                TRAVEL DATE
                            </h4>

                            <div className="search-field">
                                <label>
                                    📅 Select
                                    travel date
                                </label>

                                <input
                                    type="date"
                                    value={
                                        travelDate
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setTravelDate(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                    min={
                                        new Date()
                                            .toISOString()
                                            .split(
                                                "T"
                                            )[0]
                                    }
                                    style={{
                                        width:
                                            "100%",
                                        border:
                                            "none",
                                        outline:
                                            "none",
                                        background:
                                            "transparent",
                                        color:
                                            "#39453e",
                                        fontSize:
                                            "12px"
                                    }}
                                />
                            </div>
                        </div>

                        {searchError && (
                            <div
                                style={{
                                    marginTop:
                                        "18px",
                                    padding:
                                        "12px 14px",
                                    borderRadius:
                                        "8px",
                                    background:
                                        "#fff2f2",
                                    border:
                                        "1px solid #f1caca",
                                    color:
                                        "#b42318",
                                    fontSize:
                                        "12px"
                                }}
                            >
                                {searchError}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={
                                searchLoading
                            }
                            style={{
                                marginTop:
                                    "22px"
                            }}
                        >
                            {searchLoading
                                ? "SEARCHING..."
                                : "🔎 SEARCH AVAILABLE TRIPS"}
                        </button>
                    </form>
                </div>

                {searchMessage && (
                    <div
                        style={{
                            marginTop: "20px",
                            padding:
                                "14px 18px",
                            borderRadius:
                                "10px",
                            background:
                                "#eef8f1",
                            border:
                                "1px solid #d5eadb",
                            color:
                                "#0b5d2a",
                            fontSize:
                                "13px",
                            fontWeight:
                                "600"
                        }}
                    >
                        {searchMessage}
                    </div>
                )}

                {trips.length > 0 && (
                    <div
                        style={{
                            marginTop:
                                "24px"
                        }}
                    >
                        <div
                            className="dashboard-card"
                            style={{
                                minHeight:
                                    "auto"
                            }}
                        >
                            <div className="card-header">
                                <div>
                                    <h3>
                                        Available
                                        Trips
                                    </h3>

                                    <p>
                                        Select a
                                        trip to
                                        continue
                                        to seat
                                        selection.
                                    </p>
                                </div>

                                <div className="card-header-icon">
                                    🚌
                                </div>
                            </div>

                            <div
                                style={{
                                    display:
                                        "grid",
                                    gap: "16px",
                                    marginTop:
                                        "22px"
                                }}
                            >
                                {trips.map(
                                    (trip) => (
                                        <div
                                            key={
                                                trip.id
                                            }
                                            style={{
                                                border:
                                                    Number(
                                                        selectedTrip?.id
                                                    ) ===
                                                    Number(
                                                        trip.id
                                                    )
                                                        ? "2px solid #16803c"
                                                        : "1px solid #e3ebe5",
                                                borderRadius:
                                                    "12px",
                                                padding:
                                                    "20px",
                                                background:
                                                    Number(
                                                        selectedTrip?.id
                                                    ) ===
                                                    Number(
                                                        trip.id
                                                    )
                                                        ? "#f4fbf6"
                                                        : "#fff"
                                            }}
                                        >
                                            <div
                                                style={{
                                                    display:
                                                        "flex",
                                                    justifyContent:
                                                        "space-between",
                                                    alignItems:
                                                        "center",
                                                    gap:
                                                        "15px",
                                                    flexWrap:
                                                        "wrap"
                                                }}
                                            >
                                                <div>
                                                    <div
                                                        style={{
                                                            color:
                                                                "#16803c",
                                                            fontSize:
                                                                "16px",
                                                            fontWeight:
                                                                "700"
                                                        }}
                                                    >
                                                        {getOrigin(
                                                            trip
                                                        )}
                                                        {" → "}
                                                        {getDestination(
                                                            trip
                                                        )}
                                                    </div>

                                                    <div
                                                        style={{
                                                            marginTop:
                                                                "6px",
                                                            color:
                                                                "#8a968e",
                                                            fontSize:
                                                                "12px"
                                                        }}
                                                    >
                                                        📅{" "}
                                                        {formatDate(
                                                            trip.travel_date
                                                        )}
                                                    </div>
                                                </div>

                                                <div
                                                    style={{
                                                        color:
                                                            "#16803c",
                                                        fontSize:
                                                            "17px",
                                                        fontWeight:
                                                            "700"
                                                    }}
                                                >
                                                    {getPrice(
                                                        trip
                                                    )}{" "}
                                                    RWF
                                                </div>
                                            </div>

                                            <div
                                                style={{
                                                    display:
                                                        "grid",
                                                    gridTemplateColumns:
                                                        "repeat(4, 1fr)",
                                                    gap:
                                                        "12px",
                                                    marginTop:
                                                        "18px"
                                                }}
                                            >
                                                <div className="search-field">
                                                    <label>
                                                        DEPARTURE
                                                    </label>

                                                    <span>
                                                        🕐{" "}
                                                        {formatTime(
                                                            trip.departure_time
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="search-field">
                                                    <label>
                                                        ARRIVAL
                                                    </label>

                                                    <span>
                                                        🕐{" "}
                                                        {formatTime(
                                                            trip.arrival_time
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="search-field">
                                                    <label>
                                                        VEHICLE
                                                    </label>

                                                    <span>
                                                        🚌{" "}
                                                        {getVehicle(
                                                            trip
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="search-field">
                                                    <label>
                                                        SEATS
                                                    </label>

                                                    <span>
                                                        {trip.available_seats ??
                                                            trip.seats_available ??
                                                            "Available"}
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                className="primary-button"
                                                onClick={() =>
                                                    handleSelectTrip(
                                                        trip
                                                    )
                                                }
                                                style={{
                                                    marginTop:
                                                        "16px"
                                                }}
                                            >
                                                {Number(
                                                    selectedTrip?.id
                                                ) ===
                                                Number(
                                                    trip.id
                                                )
                                                    ? "✓ TRIP SELECTED"
                                                    : "SELECT TRIP"}
                                            </button>
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {renderSeatSelection()}
            </div>
        );
    };

    // =====================================================
    // RENDER PROFILE
    // =====================================================

    const renderProfile = () => {
        const firstName =
            user?.first_name || "";

        const lastName =
            user?.last_name || "";

        const fullName =
            firstName || lastName
                ? `${firstName} ${lastName}`.trim()
                : user?.name ||
                  "Passenger";

        const email =
            user?.email ||
            "Not available";

        const phone =
            user?.phone ||
            user?.phone_number ||
            "Not available";

        const role =
            user?.role ||
            "passenger";

        const userId =
            user?.id ||
            "Not available";

        return (
            <div className="dashboard-content">
                <div className="profile-card">
                    <div className="profile-header">
                        <div className="profile-avatar-large">
                            {getUserInitials()}
                        </div>

                        <div>
                            <h2>
                                {fullName}
                            </h2>

                            <p>
                                Passenger
                                Account
                            </p>
                        </div>
                    </div>

                    <div className="profile-details">
                        <div className="profile-detail">
                            <span>
                                Full Name
                            </span>

                            <strong>
                                {fullName}
                            </strong>
                        </div>

                        <div className="profile-detail">
                            <span>
                                Email Address
                            </span>

                            <strong>
                                {email}
                            </strong>
                        </div>

                        <div className="profile-detail">
                            <span>
                                Phone Number
                            </span>

                            <strong>
                                {phone}
                            </strong>
                        </div>

                        <div className="profile-detail">
                            <span>
                                Account Type
                            </span>

                            <strong>
                                {String(
                                    role
                                )
                                    .charAt(
                                        0
                                    )
                                    .toUpperCase() +
                                    String(
                                        role
                                    ).slice(
                                        1
                                    )}
                            </strong>
                        </div>

                        <div className="profile-detail">
                            <span>
                                Passenger ID
                            </span>

                            <strong>
                                {userId}
                            </strong>
                        </div>

                        <div className="profile-detail">
                            <span>
                                Account Status
                            </span>

                            <strong>
                                Active
                            </strong>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // =====================================================
    // RENDER BOOKINGS
    // =====================================================

    const renderBookings = () => {
        return (
            <div className="dashboard-content">
                <div
                    className="dashboard-card"
                    style={{
                        minHeight:
                            "auto"
                    }}
                >
                    <div className="card-header">
                        <div>
                            <h3>
                                🎫 My Bookings
                            </h3>

                            <p>
                                View and manage
                                your BookRide
                                reservations.
                            </p>
                        </div>

                        <div className="card-header-icon">
                            🎫
                        </div>
                    </div>

                    {bookingsLoading && (
                        <div
                            className="loading-state"
                            style={{
                                marginTop:
                                    "24px"
                            }}
                        >
                            Loading your
                            bookings...
                        </div>
                    )}

                    {bookingsError &&
                        !bookingsLoading && (
                            <div
                                className="error-state"
                                style={{
                                    marginTop:
                                        "20px"
                                }}
                            >
                                {bookingsError}
                            </div>
                        )}

                    {!bookingsLoading &&
                        !bookingsError &&
                        bookings.length ===
                            0 && (
                            <div
                                className="empty-state"
                                style={{
                                    marginTop:
                                        "24px"
                                }}
                            >
                                <div className="empty-icon">
                                    🎫
                                </div>

                                <h4>
                                    No bookings
                                    yet
                                </h4>

                                <p>
                                    You have not
                                    made any
                                    transport
                                    bookings
                                    yet.
                                </p>

                                <button
                                    type="button"
                                    className="primary-button"
                                    onClick={() =>
                                        setActivePage(
                                            "search"
                                        )
                                    }
                                    style={{
                                        marginTop:
                                            "18px"
                                    }}
                                >
                                    SEARCH FOR A
                                    TRIP
                                </button>
                            </div>
                        )}

                    {!bookingsLoading &&
                        !bookingsError &&
                        bookings.length >
                            0 && (
                            <div
                                style={{
                                    display:
                                        "grid",
                                    gap:
                                        "16px",
                                    marginTop:
                                        "24px"
                                }}
                            >
                                {bookings.map(
                                    (
                                        booking
                                    ) => (
                                        <div
                                            key={
                                                booking.id
                                            }
                                            style={{
                                                border:
                                                    "1px solid #e3ebe5",
                                                borderRadius:
                                                    "12px",
                                                padding:
                                                    "20px",
                                                background:
                                                    "#ffffff"
                                            }}
                                        >
                                            <div
                                                style={{
                                                    display:
                                                        "flex",
                                                    justifyContent:
                                                        "space-between",
                                                    alignItems:
                                                        "center",
                                                    gap:
                                                        "15px",
                                                    flexWrap:
                                                        "wrap"
                                                }}
                                            >
                                                <div>
                                                    <div
                                                        style={{
                                                            color:
                                                                "#16803c",
                                                            fontSize:
                                                                "15px",
                                                            fontWeight:
                                                                "700"
                                                        }}
                                                    >
                                                        {booking.origin}
                                                        {" → "}
                                                        {booking.destination}
                                                    </div>

                                                    <div
                                                        style={{
                                                            marginTop:
                                                                "6px",
                                                            color:
                                                                "#87938b",
                                                            fontSize:
                                                                "11px"
                                                        }}
                                                    >
                                                        Booking
                                                        Reference:
                                                        {" "}
                                                        {
                                                            booking.booking_reference
                                                        }
                                                    </div>
                                                </div>

                                                <span
                                                    style={{
                                                        padding:
                                                            "6px 11px",
                                                        borderRadius:
                                                            "20px",
                                                        background:
                                                            booking.booking_status ===
                                                            "completed"
                                                                ? "#eef8f1"
                                                                : booking.booking_status ===
                                                                  "cancelled"
                                                                ? "#fff2f2"
                                                                : "#fff8e8",
                                                        color:
                                                            booking.booking_status ===
                                                            "completed"
                                                                ? "#16803c"
                                                                : booking.booking_status ===
                                                                  "cancelled"
                                                                ? "#b42318"
                                                                : "#8a6500",
                                                        fontSize:
                                                            "10px",
                                                        fontWeight:
                                                            "700",
                                                        textTransform:
                                                            "uppercase"
                                                    }}
                                                >
                                                    {
                                                        booking.booking_status
                                                    }
                                                </span>
                                            </div>

                                            <div
                                                style={{
                                                    display:
                                                        "grid",
                                                    gridTemplateColumns:
                                                        "repeat(4, 1fr)",
                                                    gap:
                                                        "12px",
                                                    marginTop:
                                                        "18px"
                                                }}
                                            >
                                                <div className="search-field">
                                                    <label>
                                                        TRAVEL
                                                        DATE
                                                    </label>

                                                    <span>
                                                        📅{" "}
                                                        {formatDate(
                                                            booking.travel_date
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="search-field">
                                                    <label>
                                                        DEPARTURE
                                                    </label>

                                                    <span>
                                                        🕐{" "}
                                                        {formatTime(
                                                            booking.departure_time
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="search-field">
                                                    <label>
                                                        VEHICLE
                                                    </label>

                                                    <span>
                                                        🚌{" "}
                                                        {booking.vehicle_number ||
                                                            "Not available"}
                                                    </span>
                                                </div>

                                                <div className="search-field">
                                                    <label>
                                                        SEAT
                                                    </label>

                                                    <span>
                                                        💺{" "}
                                                        {booking.seat_number ||
                                                            "Not available"}
                                                    </span>
                                                </div>
                                            </div>

                                            <div
                                                style={{
                                                    display:
                                                        "flex",
                                                    justifyContent:
                                                        "space-between",
                                                    alignItems:
                                                        "center",
                                                    gap:
                                                        "15px",
                                                    marginTop:
                                                        "18px",
                                                    paddingTop:
                                                        "16px",
                                                    borderTop:
                                                        "1px solid #edf1ee",
                                                    flexWrap:
                                                        "wrap"
                                                }}
                                            >
                                                <div>
                                                    <span
                                                        style={{
                                                            display:
                                                                "block",
                                                            color:
                                                                "#87938b",
                                                            fontSize:
                                                                "10px",
                                                            textTransform:
                                                                "uppercase"
                                                        }}
                                                    >
                                                        Amount
                                                    </span>

                                                    <strong
                                                        style={{
                                                            display:
                                                                "block",
                                                            marginTop:
                                                                "4px",
                                                            color:
                                                                "#16803c",
                                                            fontSize:
                                                                "16px"
                                                        }}
                                                    >
                                                        {Number(
                                                            booking.amount ||
                                                                0
                                                        ).toLocaleString()}{" "}
                                                        RWF
                                                    </strong>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="small-button"
                                                    onClick={() =>
                                                        setSelectedBooking(
                                                            booking
                                                        )
                                                    }
                                                >
                                                    VIEW
                                                    DETAILS
                                                </button>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        )}
                </div>

                {selectedBooking && (
                    <div
                        style={{
                            position:
                                "fixed",
                            inset: 0,
                            background:
                                "rgba(0, 0, 0, 0.35)",
                            display:
                                "flex",
                            alignItems:
                                "center",
                            justifyContent:
                                "center",
                            padding: "20px",
                            zIndex: 1000
                        }}
                        onClick={() =>
                            setSelectedBooking(
                                null
                            )
                        }
                    >
                        <div
                            className="dashboard-card"
                            style={{
                                width:
                                    "100%",
                                maxWidth:
                                    "600px",
                                maxHeight:
                                    "90vh",
                                overflowY:
                                    "auto"
                            }}
                            onClick={(
                                event
                            ) =>
                                event.stopPropagation()
                            }
                        >
                            <div className="card-header">
                                <div>
                                    <h3>
                                        🎫 Booking
                                        Details
                                    </h3>

                                    <p>
                                        Complete
                                        information
                                        about your
                                        reservation.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setSelectedBooking(
                                            null
                                        )
                                    }
                                    style={{
                                        border:
                                            "none",
                                        background:
                                            "transparent",
                                        cursor:
                                            "pointer",
                                        fontSize:
                                            "20px"
                                    }}
                                >
                                    ✕
                                </button>
                            </div>

                            <div
                                style={{
                                    display:
                                        "grid",
                                    gap:
                                        "12px",
                                    marginTop:
                                        "22px"
                                }}
                            >
                                <div className="profile-detail">
                                    <span>
                                        Booking
                                        Reference
                                    </span>

                                    <strong>
                                        {
                                            selectedBooking.booking_reference
                                        }
                                    </strong>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Route
                                    </span>

                                    <strong>
                                        {
                                            selectedBooking.origin
                                        }
                                        {" → "}
                                        {
                                            selectedBooking.destination
                                        }
                                    </strong>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Travel
                                        Date
                                    </span>

                                    <strong>
                                        {formatDate(
                                            selectedBooking.travel_date
                                        )}
                                    </strong>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Departure
                                    </span>

                                    <strong>
                                        {formatTime(
                                            selectedBooking.departure_time
                                        )}
                                    </strong>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Arrival
                                    </span>

                                    <strong>
                                        {formatTime(
                                            selectedBooking.arrival_time
                                        )}
                                    </strong>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Vehicle
                                    </span>

                                    <strong>
                                        {
                                            selectedBooking.vehicle_number
                                        }{" "}
                                        (
                                        {
                                            selectedBooking.vehicle_type
                                        }
                                        )
                                    </strong>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Seat
                                    </span>

                                    <strong>
                                        {
                                            selectedBooking.seat_number
                                        }
                                    </strong>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Amount
                                    </span>

                                    <strong>
                                        {Number(
                                            selectedBooking.amount ||
                                                0
                                        ).toLocaleString()}{" "}
                                        RWF
                                    </strong>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Booking
                                        Status
                                    </span>

                                    <strong>
                                        {
                                            selectedBooking.booking_status
                                        }
                                    </strong>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="primary-button"
                                onClick={() =>
                                    setSelectedBooking(
                                        null
                                    )
                                }
                                style={{
                                    marginTop:
                                        "20px"
                                }}
                            >
                                CLOSE
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // =====================================================
    // RENDER PAYMENTS
    // =====================================================

    const renderPayments = () => {
        const getBookingPaymentStatus =
            (booking) => {
                const bookingPayments =
                    payments.filter(
                        (payment) =>
                            Number(
                                payment.booking_id
                            ) ===
                            Number(
                                booking.id
                            )
                    );

                if (
                    bookingPayments.length ===
                    0
                ) {
                    return (
                        booking.payment_status ||
                        null
                    );
                }

                const successfulPayment =
                    bookingPayments.find(
                        (payment) =>
                            payment.payment_status ===
                            "successful"
                    );

                if (
                    successfulPayment
                ) {
                    return "successful";
                }

                const pendingPayment =
                    bookingPayments.find(
                        (payment) =>
                            payment.payment_status ===
                            "pending"
                    );

                if (
                    pendingPayment
                ) {
                    return "pending";
                }

                const latestPayment =
                    bookingPayments[
                        bookingPayments.length -
                            1
                    ];

                return latestPayment.payment_status;
            };

        const paidBookings =
            bookings.filter(
                (booking) =>
                    getBookingPaymentStatus(
                        booking
                    ) === "successful"
            );

        const unpaidBookings =
            bookings.filter(
                (booking) => {
                    const status =
                        getBookingPaymentStatus(
                            booking
                        );

                    return (
                        status === null ||
                        status ===
                            undefined ||
                        status === "failed"
                    );
                }
            );

        const handlePaymentBookingSelect =
            (booking) => {
                setSelectedPaymentBooking(
                    booking
                );

                setPaymentMethod(
                    "mobile_money"
                );

                setPaymentPhone("");
                setCardNumber("");
                setCardName("");
                setCardExpiry("");
                setCardCvv("");
                setBankName("");
                setBankReference("");

                setPaymentMessage("");
                setPaymentError("");
            };

        const handlePayment =
            async () => {
                if (
                    !selectedPaymentBooking
                ) {
                    setPaymentError(
                        "Please select a booking to pay."
                    );
                    return;
                }

                setPaymentLoading(true);
                setPaymentMessage("");
                setPaymentError("");

                try {
                    if (
                        paymentMethod ===
                        "mobile_money"
                    ) {
                        if (
                            !paymentPhone.trim()
                        ) {
                            throw new Error(
                                "Please enter your mobile money phone number."
                            );
                        }
                    }

                    if (
                        paymentMethod ===
                        "card"
                    ) {
                        if (
                            !cardNumber.trim()
                        ) {
                            throw new Error(
                                "Please enter your card number."
                            );
                        }

                        if (
                            !cardName.trim()
                        ) {
                            throw new Error(
                                "Please enter the cardholder name."
                            );
                        }

                        if (
                            !cardExpiry.trim()
                        ) {
                            throw new Error(
                                "Please enter the card expiry date."
                            );
                        }

                        if (
                            !cardCvv.trim()
                        ) {
                            throw new Error(
                                "Please enter the card security code."
                            );
                        }
                    }

                    if (
                        paymentMethod ===
                        "bank_account"
                    ) {
                        if (!bankName) {
                            throw new Error(
                                "Please select your bank."
                            );
                        }

                        if (
                            !bankReference.trim()
                        ) {
                            throw new Error(
                                "Please enter the bank payment reference."
                            );
                        }
                    }

                    const amount =
                        Number(
                            selectedPaymentBooking.amount
                        );

                    if (
                        !amount ||
                        amount <= 0
                    ) {
                        throw new Error(
                            "Invalid booking amount."
                        );
                    }

                    const response =
                        await fetch(
                            "http://localhost:5000/api/payments",
                            {
                                method:
                                    "POST",
                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },
                                body: JSON.stringify(
                                    {
                                        booking_id:
                                            selectedPaymentBooking.id,
                                        user_id:
                                            user.id,
                                        amount:
                                            amount,
                                        payment_method:
                                            paymentMethod,
                                        transaction_reference:
                                            paymentMethod ===
                                            "bank_account"
                                                ? bankReference
                                                : undefined
                                    }
                                )
                            }
                        );

                    const data =
                        await response.json();

                    if (
                        !response.ok
                    ) {
                        throw new Error(
                            data.message ||
                                "Unable to create payment."
                        );
                    }

                    if (
                        data.payment &&
                        data.payment
                            .payment_status ===
                            "pending"
                    ) {
                        setPaymentMessage(
                            `Payment is pending for ${amount.toLocaleString()} RWF.`
                        );

                        const paymentId =
                            data.payment.id;

                        setTimeout(
                            async () => {
                                try {
                                    const statusResponse =
                                        await fetch(
                                            `http://localhost:5000/api/payments/${paymentId}/status`,
                                            {
                                                method:
                                                    "PATCH",
                                                headers: {
                                                    "Content-Type":
                                                        "application/json"
                                                },
                                                body: JSON.stringify(
                                                    {
                                                        status:
                                                            "successful"
                                                    }
                                                )
                                            }
                                        );

                                    const statusData =
                                        await statusResponse.json();

                                    if (
                                        !statusResponse.ok
                                    ) {
                                        throw new Error(
                                            statusData.message ||
                                                "Payment processing failed."
                                        );
                                    }

                                    if (
                                        statusData.payment &&
                                        statusData.payment
                                            .payment_status ===
                                            "successful"
                                    ) {
                                        setPaymentMessage(
                                            `Payment successful! ${amount.toLocaleString()} RWF has been processed.`
                                        );

                                          await loadBookings();
                                          setActivePage("tickets"); 
                                    }
                                } catch (error) {
                                    console.error(
                                        "Payment processing error:",
                                        error
                                    );

                                    setPaymentError(
                                        error.message ||
                                            "Payment failed."
                                    );
                                } finally {
                                    setPaymentLoading(
                                        false
                                    );
                                }
                            },
                            1500
                        );

                        return;
                    }

                    setPaymentMessage(
                        data.message ||
                            "Payment request created."
                    );

                    setPaymentLoading(
                        false
                    );
                } catch (error) {
                    console.error(
                        "Payment error:",
                        error
                    );

                    setPaymentError(
                        error.message ||
                            "Payment failed."
                    );

                    setPaymentLoading(
                        false
                    );
                }
            };

        return (
            <div className="dashboard-card">
                <div className="card-header">
                    <div>
                        <h2>
                            Payments
                        </h2>

                        <p>
                            Manage payments for
                            your BookRide
                            bookings.
                        </p>
                    </div>
                </div>

                <div
                    style={{
                        display:
                            "grid",
                        gridTemplateColumns:
                            "repeat(3, minmax(0, 1fr))",
                        gap: "15px",
                        marginBottom:
                            "24px"
                    }}
                >
                    <div className="profile-detail">
                        <span>
                            Bookings to Pay
                        </span>

                        <strong>
                            {
                                unpaidBookings.length
                            }
                        </strong>
                    </div>

                    <div className="profile-detail">
                        <span>
                            Successful
                            Payments
                        </span>

                        <strong>
                            {
                                paidBookings.length
                            }
                        </strong>
                    </div>

                    <div className="profile-detail">
                        <span>
                            Total Paid
                        </span>

                        <strong>
                            {paidBookings
                                .reduce(
                                    (
                                        total,
                                        booking
                                    ) =>
                                        total +
                                        Number(
                                            booking.amount ||
                                                0
                                        ),
                                    0
                                )
                                .toLocaleString()}{" "}
                            RWF
                        </strong>
                    </div>
                </div>

                {paymentError && (
                    <div className="error-state">
                        {paymentError}
                    </div>
                )}

                {paymentMessage && (
                    <div className="success-state">
                        {paymentMessage}
                    </div>
                )}

                <div
                    style={{
                        marginBottom:
                            "28px"
                    }}
                >
                    <div className="card-header">
                        <div>
                            <h3>
                                Bookings to Pay
                            </h3>

                            <p>
                                Select a booking
                                to make its
                                payment.
                            </p>
                        </div>
                    </div>

                    {bookingsLoading ? (
                        <div className="loading-state">
                            Loading
                            bookings...
                        </div>
                    ) : unpaidBookings.length ===
                      0 ? (
                        <div className="empty-state">
                            You have no
                            bookings waiting
                            for payment.
                        </div>
                    ) : (
                        <div>
                            {unpaidBookings.map(
                                (
                                    booking
                                ) => (
                                    <div
                                        key={
                                            booking.id
                                        }
                                        style={{
                                            border:
                                                "1px solid #e4ebe6",
                                            borderRadius:
                                                "10px",
                                            padding:
                                                "18px",
                                            marginBottom:
                                                "12px",
                                            background:
                                                selectedPaymentBooking?.id ===
                                                booking.id
                                                    ? "#f3faf5"
                                                    : "#ffffff"
                                        }}
                                    >
                                        <div
                                            style={{
                                                display:
                                                    "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems:
                                                    "center",
                                                gap:
                                                    "15px",
                                                flexWrap:
                                                    "wrap"
                                            }}
                                        >
                                            <div>
                                                <strong>
                                                    {
                                                        booking.booking_reference
                                                    }
                                                </strong>

                                                <p
                                                    style={{
                                                        margin:
                                                            "7px 0 0",
                                                        color:
                                                            "#66736b",
                                                        fontSize:
                                                            "13px"
                                                    }}
                                                >
                                                    {
                                                        booking.origin
                                                    }
                                                    {" → "}
                                                    {
                                                        booking.destination
                                                    }
                                                </p>

                                                <p
                                                    style={{
                                                        margin:
                                                            "5px 0 0",
                                                        color:
                                                            "#87938b",
                                                        fontSize:
                                                            "12px"
                                                    }}
                                                >
                                                    Seat{" "}
                                                    {
                                                        booking.seat_number
                                                    }
                                                    {" • "}
                                                    {
                                                        booking.vehicle_number
                                                    }
                                                </p>
                                            </div>

                                            <div
                                                style={{
                                                    textAlign:
                                                        "right"
                                                }}
                                            >
                                                <strong
                                                    style={{
                                                        display:
                                                            "block",
                                                        color:
                                                            "#16803c",
                                                        fontSize:
                                                            "16px"
                                                    }}
                                                >
                                                    {Number(
                                                        booking.amount ||
                                                            0
                                                    ).toLocaleString()}{" "}
                                                    RWF
                                                </strong>

                                                <button
                                                    type="button"
                                                    className="primary-button"
                                                    style={{
                                                        marginTop:
                                                            "8px"
                                                    }}
                                                    onClick={() =>
                                                        handlePaymentBookingSelect(
                                                            booking
                                                        )
                                                    }
                                                >
                                                    PAY NOW
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </div>

                {selectedPaymentBooking && (
                    <div
                        style={{
                            borderTop:
                                "1px solid #e6ece8",
                            paddingTop:
                                "24px"
                        }}
                    >
                        <div className="card-header">
                            <div>
                                <h3>
                                    Make Payment
                                </h3>

                                <p>
                                    Booking{" "}
                                    <strong>
                                        {
                                            selectedPaymentBooking.booking_reference
                                        }
                                    </strong>
                                </p>
                            </div>
                        </div>

                        <div
                            className="profile-detail"
                            style={{
                                marginBottom:
                                    "20px",
                                background:
                                    "#f7faf8"
                            }}
                        >
                            <span>
                                Amount to Pay
                            </span>

                            <strong
                                style={{
                                    fontSize:
                                        "20px",
                                    color:
                                        "#16803c"
                                }}
                            >
                                {Number(
                                    selectedPaymentBooking.amount ||
                                        0
                                ).toLocaleString()}{" "}
                                RWF
                            </strong>
                        </div>

                        <div
                            style={{
                                display:
                                    "flex",
                                gap: "10px",
                                flexWrap:
                                    "wrap",
                                marginBottom:
                                    "20px"
                            }}
                        >
                            <button
                                type="button"
                                className={
                                    paymentMethod ===
                                    "mobile_money"
                                        ? "primary-button"
                                        : "small-button"
                                }
                                onClick={() =>
                                    setPaymentMethod(
                                        "mobile_money"
                                    )
                                }
                            >
                                Mobile Money
                            </button>

                            <button
                                type="button"
                                className={
                                    paymentMethod ===
                                    "card"
                                        ? "primary-button"
                                        : "small-button"
                                }
                                onClick={() =>
                                    setPaymentMethod(
                                        "card"
                                    )
                                }
                            >
                                Card
                            </button>

                            <button
                                type="button"
                                className={
                                    paymentMethod ===
                                    "bank_account"
                                        ? "primary-button"
                                        : "small-button"
                                }
                                onClick={() =>
                                    setPaymentMethod(
                                        "bank_account"
                                    )
                                }
                            >
                                Bank Account
                            </button>
                        </div>

                        {paymentMethod ===
                            "mobile_money" && (
                            <div>
                                <div className="profile-detail">
                                    <span>
                                        Mobile Money
                                        Phone
                                        Number
                                    </span>

                                    <input
                                        type="tel"
                                        value={
                                            paymentPhone
                                        }
                                        onChange={(
                                            e
                                        ) =>
                                            setPaymentPhone(
                                                e
                                                    .target
                                                    .value
                                            )
                                        }
                                        placeholder="07XXXXXXXX"
                                        style={{
                                            width:
                                                "100%",
                                            padding:
                                                "11px",
                                            marginTop:
                                                "6px",
                                            border:
                                                "1px solid #dce5df",
                                            borderRadius:
                                                "6px",
                                            boxSizing:
                                                "border-box"
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {paymentMethod ===
                            "card" && (
                            <div>
                                <div
                                    style={{
                                        display:
                                            "grid",
                                        gridTemplateColumns:
                                            "repeat(2, minmax(0, 1fr))",
                                        gap:
                                            "15px"
                                    }}
                                >
                                    <div className="profile-detail">
                                        <span>
                                            Card
                                            Number
                                        </span>

                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            value={
                                                cardNumber
                                            }
                                            onChange={(
                                                e
                                            ) =>
                                                setCardNumber(
                                                    e
                                                        .target
                                                        .value
                                                )
                                            }
                                            placeholder="1234 5678 9012 3456"
                                            style={{
                                                width:
                                                    "100%",
                                                padding:
                                                    "11px",
                                                marginTop:
                                                    "6px",
                                                border:
                                                    "1px solid #dce5df",
                                                borderRadius:
                                                    "6px",
                                                boxSizing:
                                                    "border-box"
                                            }}
                                        />
                                    </div>

                                    <div className="profile-detail">
                                        <span>
                                            Cardholder
                                            Name
                                        </span>

                                        <input
                                            type="text"
                                            value={
                                                cardName
                                            }
                                            onChange={(
                                                e
                                            ) =>
                                                setCardName(
                                                    e
                                                        .target
                                                        .value
                                                )
                                            }
                                            placeholder="Name on card"
                                            style={{
                                                width:
                                                    "100%",
                                                padding:
                                                    "11px",
                                                marginTop:
                                                    "6px",
                                                border:
                                                    "1px solid #dce5df",
                                                borderRadius:
                                                    "6px",
                                                boxSizing:
                                                    "border-box"
                                            }}
                                        />
                                    </div>

                                    <div className="profile-detail">
                                        <span>
                                            Expiry
                                            Date
                                        </span>

                                        <input
                                            type="text"
                                            value={
                                                cardExpiry
                                            }
                                            onChange={(
                                                e
                                            ) =>
                                                setCardExpiry(
                                                    e
                                                        .target
                                                        .value
                                                )
                                            }
                                            placeholder="MM/YY"
                                            style={{
                                                width:
                                                    "100%",
                                                padding:
                                                    "11px",
                                                marginTop:
                                                    "6px",
                                                border:
                                                    "1px solid #dce5df",
                                                borderRadius:
                                                    "6px",
                                                boxSizing:
                                                    "border-box"
                                            }}
                                        />
                                    </div>

                                    <div className="profile-detail">
                                        <span>
                                            Security
                                            Code
                                        </span>

                                        <input
                                            type="password"
                                            inputMode="numeric"
                                            value={
                                                cardCvv
                                            }
                                            onChange={(
                                                e
                                            ) =>
                                                setCardCvv(
                                                    e
                                                        .target
                                                        .value
                                                )
                                            }
                                            placeholder="CVV"
                                            style={{
                                                width:
                                                    "100%",
                                                padding:
                                                    "11px",
                                                marginTop:
                                                    "6px",
                                                border:
                                                    "1px solid #dce5df",
                                                borderRadius:
                                                    "6px",
                                                boxSizing:
                                                    "border-box"
                                            }}
                                        />
                                    </div>
                                </div>

                                <p
                                    style={{
                                        fontSize:
                                            "11px",
                                        color:
                                            "#87938b",
                                        marginTop:
                                            "10px"
                                    }}
                                >
                                    In the real
                                    payment
                                    system, card
                                    information
                                    should be
                                    handled by a
                                    secure
                                    payment
                                    provider
                                    rather than
                                    stored by
                                    BookRide.
                                </p>
                            </div>
                        )}

                        {paymentMethod ===
                            "bank_account" && (
                            <div>
                                <div
                                    className="profile-detail"
                                    style={{
                                        marginBottom:
                                            "15px"
                                    }}
                                >
                                    <span>
                                        Select Bank
                                    </span>

                                    <select
                                        value={
                                            bankName
                                        }
                                        onChange={(
                                            e
                                        ) =>
                                            setBankName(
                                                e
                                                    .target
                                                    .value
                                            )
                                        }
                                        style={{
                                            width:
                                                "100%",
                                            padding:
                                                "11px",
                                            marginTop:
                                                "6px",
                                            border:
                                                "1px solid #dce5df",
                                            borderRadius:
                                                "6px",
                                            background:
                                                "#ffffff"
                                        }}
                                    >
                                        <option value="">
                                            Select
                                            your bank
                                        </option>

                                        <option value="BK">
                                            Bank of
                                            Kigali
                                        </option>

                                        <option value="EQUITY">
                                            Equity Bank
                                            Rwanda
                                        </option>

                                        <option value="I&M">
                                            I&M Bank
                                            Rwanda
                                        </option>

                                        <option value="BPR">
                                            BPR Bank
                                            Rwanda
                                        </option>
                                    </select>
                                </div>

                                <div className="profile-detail">
                                    <span>
                                        Bank Payment
                                        Reference
                                    </span>

                                    <input
                                        type="text"
                                        value={
                                            bankReference
                                        }
                                        onChange={(
                                            e
                                        ) =>
                                            setBankReference(
                                                e
                                                    .target
                                                    .value
                                            )
                                        }
                                        placeholder="Enter bank payment reference"
                                        style={{
                                            width:
                                                "100%",
                                            padding:
                                                "11px",
                                            marginTop:
                                                "6px",
                                            border:
                                                "1px solid #dce5df",
                                            borderRadius:
                                                "6px",
                                            boxSizing:
                                                "border-box"
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        <div
                            style={{
                                marginTop:
                                    "20px",
                                display:
                                    "flex",
                                gap: "10px",
                                flexWrap:
                                    "wrap"
                            }}
                        >
                            <button
                                type="button"
                                className="primary-button"
                                onClick={
                                    handlePayment
                                }
                                disabled={
                                    paymentLoading
                                }
                            >
                                {paymentLoading
                                    ? "PROCESSING..."
                                    : `PAY ${Number(
                                          selectedPaymentBooking.amount ||
                                              0
                                      ).toLocaleString()} RWF`}
                            </button>

                            <button
                                type="button"
                                className="small-button"
                                onClick={() => {
                                    setSelectedPaymentBooking(
                                        null
                                    );
                                    setPaymentError(
                                        ""
                                    );
                                    setPaymentMessage(
                                        ""
                                    );
                                }}
                            >
                                CANCEL
                            </button>
                        </div>
                    </div>
                )}

                {paidBookings.length >
                    0 && (
                    <div
                        style={{
                            marginTop:
                                "30px",
                            borderTop:
                                "1px solid #e6ece8",
                            paddingTop:
                                "24px"
                        }}
                    >
                        <div className="card-header">
                            <div>
                                <h3>
                                    Payment
                                    History
                                </h3>

                                <p>
                                    Your
                                    bookings
                                    with
                                    successful
                                    payments.
                                </p>
                            </div>
                        </div>

                        {paidBookings.map(
                            (booking) => (
                                <div
                                    key={
                                        booking.id
                                    }
                                    style={{
                                        border:
                                            "1px solid #e4ebe6",
                                        borderRadius:
                                            "10px",
                                        padding:
                                            "16px",
                                        marginBottom:
                                            "10px"
                                    }}
                                >
                                    <div
                                        style={{
                                            display:
                                                "flex",
                                            justifyContent:
                                                "space-between",
                                            alignItems:
                                                "center",
                                            gap:
                                                "15px",
                                            flexWrap:
                                                "wrap"
                                        }}
                                    >
                                        <div>
                                            <strong>
                                                {
                                                    booking.booking_reference
                                                }
                                            </strong>

                                            <p
                                                style={{
                                                    margin:
                                                        "6px 0 0",
                                                    fontSize:
                                                        "12px",
                                                    color:
                                                        "#87938b"
                                                }}
                                            >
                                                {
                                                    booking.origin
                                                }
                                                {" → "}
                                                {
                                                    booking.destination
                                                }
                                            </p>
                                        </div>

                                        <div
                                            style={{
                                                textAlign:
                                                    "right"
                                            }}
                                        >
                                            <strong>
                                                {Number(
                                                    booking.amount ||
                                                        0
                                                ).toLocaleString()}{" "}
                                                RWF
                                            </strong>

                                            <p
                                                style={{
                                                    margin:
                                                        "4px 0 0",
                                                    color:
                                                        "#16803c",
                                                    fontSize:
                                                        "12px"
                                                }}
                                            >
                                                Successful
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                )}
            </div>
        );
    };

   const handleDownloadTicket = (booking, paymentMethod, paidAt) => {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();

    const reference =
        booking.booking_reference || `BR-${booking.id}`;

    // Ticket heading
    pdf.setFillColor(22, 128, 59);
    pdf.rect(0, 0, pageWidth, 32, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(17);
    pdf.text("BOOKRIDE DIGITAL TICKET", 14, 14);

    pdf.setFontSize(10);
    pdf.text(`Booking Reference: ${reference}`, 14, 24);

    // Ticket details
    pdf.setTextColor(35, 45, 38);
    pdf.setFontSize(11);

    let y = 45;

    const addField = (label, value) => {
        const textValue =
            value === undefined || value === null || value === ""
                ? "N/A"
                : String(value);

        const wrappedValue = pdf.splitTextToSize(textValue, 115);
        const fieldHeight = Math.max(8, wrappedValue.length * 6);

        if (y + fieldHeight > 275) {
            pdf.addPage();
            y = 20;
        }

        pdf.setFont("helvetica", "bold");
        pdf.text(`${label}:`, 14, y);

        pdf.setFont("helvetica", "normal");
        pdf.text(wrappedValue, 72, y);

        y += fieldHeight;
    };

    addField("Passenger", getUserName());
    addField("Email", user?.email);
    addField("Booking Reference", reference);
    addField("Departure From", booking.origin);
    addField("Destination", booking.destination);
    addField("Travel Date", formatDate(booking.travel_date));
    addField("Departure Time", formatTime(booking.departure_time));
    addField("Arrival Time", formatTime(booking.arrival_time));
    addField("Vehicle", booking.vehicle_number);
    addField("Seat Number", booking.seat_number);

    addField(
        "Amount Paid",
        `${Number(booking.amount || 0).toLocaleString()} RWF`
    );

    addField("Payment Status", "SUCCESSFUL");
    addField("Payment Method", paymentMethod);
    addField(
        "Payment Date",
        paidAt ? new Date(paidAt).toLocaleString() : "N/A"
    );
    addField("Booking Status", booking.booking_status || "confirmed");

    // Offline reminder
    if (y > 265) {
        pdf.addPage();
        y = 20;
    } else {
        y += 5;
    }

    pdf.setDrawColor(22, 128, 59);
    pdf.line(14, y, pageWidth - 14, y);
    y += 9;

    pdf.setFontSize(9);
    pdf.setTextColor(90, 100, 93);

    pdf.text(
        pdf.splitTextToSize(
            "BookRide: Keep this downloaded ticket on your device. " +
            "You can open this PDF without an internet connection.",
            pageWidth - 28
        ),
        14,
        y
    );

    // Download the PDF
    const safeReference = String(reference).replace(
        /[^a-z0-9_-]/gi,
        "-"
    );

    pdf.save(`BookRide-Ticket-${safeReference}.pdf`);
};

    // =====================================================
// RENDER DIGITAL TICKETS
// =====================================================

const renderTickets = () => {
    const getBookingPaymentStatus = (booking) => {
        const bookingPayments = payments.filter(
            (payment) =>
                Number(payment.booking_id) === Number(booking.id)
        );

        if (bookingPayments.length === 0) {
            return booking.payment_status || null;
        }

        const successfulPayment = bookingPayments.find(
            (payment) =>
                payment.payment_status === "successful"
        );

        if (successfulPayment) {
            return "successful";
        }

        const pendingPayment = bookingPayments.find(
            (payment) =>
                payment.payment_status === "pending"
        );

        if (pendingPayment) {
            return "pending";
        }

        const latestPayment =
            bookingPayments[bookingPayments.length - 1];

        return latestPayment.payment_status;
    };

    const paidBookings = bookings.filter(
        (booking) =>
            getBookingPaymentStatus(booking) === "successful"
    );

    return (
        <div className="dashboard-content">
            <div className="dashboard-card">
                <div className="card-header">
                    <div>
                        <h2>🎟️ My Digital Tickets</h2>

                        <p>
                            Your tickets for successfully paid
                            BookRide bookings.
                        </p>
                    </div>

                    <div className="card-header-icon">
                        🎟️
                    </div>
                </div>

                {bookingsLoading && (
                    <div className="loading-state">
                        Loading your tickets...
                    </div>
                )}

                {bookingsError && !bookingsLoading && (
                    <div className="error-state">
                        {bookingsError}
                    </div>
                )}

                {!bookingsLoading &&
                    !bookingsError &&
                    paidBookings.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-icon">
                                🎟️
                            </div>

                            <h4>
                                No tickets available
                            </h4>

                            <p>
                                Your digital ticket will appear
                                here after your booking payment
                                is successful.
                            </p>
                        </div>
                    )}

                {!bookingsLoading &&
                    !bookingsError &&
                    paidBookings.length > 0 && (
                        <div
                            style={{
                                display: "grid",
                                gap: "20px",
                                marginTop: "24px"
                            }}
                        >
                            {paidBookings.map((booking) => {
                                const bookingPayments =
                                    payments.filter(
                                        (payment) =>
                                            Number(
                                                payment.booking_id
                                            ) ===
                                            Number(booking.id)
                                    );

                                const successfulPayment =
                                    bookingPayments.find(
                                        (payment) =>
                                            payment.payment_status ===
                                            "successful"
                                    );

                                const paymentMethod =
                                    successfulPayment?.payment_method ||
                                    booking.payment_method ||
                                    "N/A";

                                const paidAt =
                                    successfulPayment?.paid_at ||
                                    booking.paid_at;

                                return (
                                    <div
                                        key={booking.id}
                                        style={{
                                            border:
                                                "1px solid #dce8df",
                                            borderRadius:
                                                "14px",
                                            overflow:
                                                "hidden",
                                            background:
                                                "#ffffff",
                                            boxShadow:
                                                "0 4px 14px rgba(0,0,0,0.05)"
                                        }}
                                    >
                                        {/* TICKET HEADER */}
                                        <div
                                            style={{
                                                background:
                                                    "#16803c",
                                                color:
                                                    "#ffffff",
                                                padding:
                                                    "18px 20px",
                                                display:
                                                    "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems:
                                                    "center",
                                                gap: "15px",
                                                flexWrap:
                                                    "wrap"
                                            }}
                                        >
                                            <div>
                                                <div
                                                    style={{
                                                        fontSize:
                                                            "12px",
                                                        opacity:
                                                            0.9,
                                                        marginBottom:
                                                            "5px"
                                                    }}
                                                >
                                                    BOOKRIDE
                                                    DIGITAL
                                                    TICKET
                                                </div>

                                                <strong
                                                    style={{
                                                        fontSize:
                                                            "20px"
                                                    }}
                                                >
                                                    🎟️ Travel
                                                    Ticket
                                                </strong>
                                            </div>

                                            <div
                                                style={{
                                                    textAlign:
                                                        "right"
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        fontSize:
                                                            "11px",
                                                        opacity:
                                                            0.9
                                                    }}
                                                >
                                                    TICKET
                                                </div>

                                                <strong>
                                                    {booking.booking_reference ||
                                                        `BR-${booking.id}`}
                                                </strong>
                                            </div>
                                        </div>

                                        {/* ROUTE */}
                                        <div
                                            style={{
                                                padding:
                                                    "24px 20px",
                                                borderBottom:
                                                    "1px solid #e6ece8"
                                            }}
                                        >
                                            <div
                                                style={{
                                                    display:
                                                        "grid",
                                                    gridTemplateColumns:
                                                        "1fr auto 1fr",
                                                    alignItems:
                                                        "center",
                                                    gap: "15px"
                                                }}
                                            >
                                                <div>
                                                    <span
                                                        style={{
                                                            display:
                                                                "block",
                                                            fontSize:
                                                                "11px",
                                                            color:
                                                                "#87938b",
                                                            marginBottom:
                                                                "5px"
                                                        }}
                                                    >
                                                        FROM
                                                    </span>

                                                    <strong
                                                        style={{
                                                            fontSize:
                                                                "18px",
                                                            color:
                                                                "#0b5d2a"
                                                        }}
                                                    >
                                                        {booking.origin ||
                                                            "N/A"}
                                                    </strong>
                                                </div>

                                                <div
                                                    style={{
                                                        fontSize:
                                                            "22px",
                                                        color:
                                                            "#16803c"
                                                    }}
                                                >
                                                    →
                                                </div>

                                                <div
                                                    style={{
                                                        textAlign:
                                                            "right"
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            display:
                                                                "block",
                                                            fontSize:
                                                                "11px",
                                                            color:
                                                                "#87938b",
                                                            marginBottom:
                                                                "5px"
                                                        }}
                                                    >
                                                        TO
                                                    </span>

                                                    <strong
                                                        style={{
                                                            fontSize:
                                                                "18px",
                                                            color:
                                                                "#0b5d2a"
                                                        }}
                                                    >
                                                        {booking.destination ||
                                                            "N/A"}
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>

                                        {/* TICKET DETAILS */}
                                        <div
                                            style={{
                                                padding:
                                                    "20px",
                                                display:
                                                    "grid",
                                                gridTemplateColumns:
                                                    "repeat(2, minmax(0, 1fr))",
                                                gap: "15px"
                                            }}
                                        >
                                            <div className="profile-detail">
                                                <span>
                                                    Passenger
                                                </span>

                                                <strong>
                                                    {getUserName()}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Passenger Email
                                                </span>

                                                <strong>
                                                    {user?.email ||
                                                        "N/A"}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Travel Date
                                                </span>

                                                <strong>
                                                    {formatDate(
                                                        booking.travel_date
                                                    )}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Departure
                                                </span>

                                                <strong>
                                                    {formatTime(
                                                        booking.departure_time
                                                    )}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Arrival
                                                </span>

                                                <strong>
                                                    {formatTime(
                                                        booking.arrival_time
                                                    )}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Vehicle
                                                </span>

                                                <strong>
                                                    {booking.vehicle_number ||
                                                        "N/A"}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Seat
                                                </span>

                                                <strong>
                                                    {booking.seat_number ||
                                                        "N/A"}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Booking Reference
                                                </span>

                                                <strong>
                                                    {booking.booking_reference ||
                                                        `BR-${booking.id}`}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Payment Method
                                                </span>

                                                <strong>
                                                    {paymentMethod ===
                                                    "mobile_money"
                                                        ? "Mobile Money"
                                                        : paymentMethod ===
                                                          "bank_account"
                                                        ? "Bank Account"
                                                        : paymentMethod ===
                                                          "card"
                                                        ? "Card"
                                                        : paymentMethod}
                                                </strong>
                                            </div>

                                            <div className="profile-detail">
                                                <span>
                                                    Amount Paid
                                                </span>

                                                <strong
                                                    style={{
                                                        color:
                                                            "#16803c"
                                                    }}
                                                >
                                                    {Number(
                                                        booking.amount ||
                                                            0
                                                    ).toLocaleString()}{" "}
                                                    RWF
                                                </strong>
                                            </div>
                                        </div>

                                        {/* PAYMENT STATUS */}
                                        <div
                                            style={{
                                                margin:
                                                    "0 20px 20px",
                                                padding:
                                                    "14px",
                                                background:
                                                    "#f3faf5",
                                                border:
                                                    "1px solid #cfe7d6",
                                                borderRadius:
                                                    "8px",
                                                display:
                                                    "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems:
                                                    "center",
                                                gap: "10px",
                                                flexWrap:
                                                    "wrap"
                                            }}
                                        >
                                            <div>
                                                <span
                                                    style={{
                                                        display:
                                                            "block",
                                                        fontSize:
                                                            "11px",
                                                        color:
                                                            "#66736b"
                                                    }}
                                                >
                                                    PAYMENT STATUS
                                                </span>

                                                <strong
                                                    style={{
                                                        color:
                                                            "#16803c"
                                                    }}
                                                >
                                                    ✓ PAYMENT
                                                    SUCCESSFUL
                                                </strong>
                                            </div>

                                            {paidAt && (
                                                <div
                                                    style={{
                                                        textAlign:
                                                            "right"
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            display:
                                                                "block",
                                                            fontSize:
                                                                "11px",
                                                            color:
                                                                "#66736b"
                                                        }}
                                                    >
                                                        PAID
                                                    </span>

                                                    <strong
                                                        style={{
                                                            fontSize:
                                                                "12px"
                                                        }}
                                                    >
                                                        {new Date(
                                                            paidAt
                                                        ).toLocaleString()}
                                                    </strong>
                                                </div>
                                            )}
                                        </div>

                                        {/* TICKET FOOTER */}
                                        <div
                                            style={{
                                                borderTop:
                                                    "1px dashed #cfdad3",
                                                padding:
                                                    "15px 20px",
                                                display:
                                                    "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems:
                                                    "center",
                                                gap: "10px",
                                                flexWrap:
                                                    "wrap",
                                                background:
                                                    "#f8fbf9"
                                            }}
                                        >
                                            <span
                                                style={{
                                                    fontSize:
                                                        "12px",
                                                    color:
                                                        "#66736b"
                                                }}
                                            >
                                                Booking Status:{" "}
                                                <strong>
                                                    {booking.booking_status ||
                                                        "confirmed"}
                                                </strong>
                                            </span>

                                            <span
                                                style={{
                                                    fontSize:
                                                        "12px",
                                                    color:
                                                        "#16803c",
                                                    fontWeight:
                                                        "600"
                                                }}
                                            >
                                                ✓ Valid Paid Ticket
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
            </div>
        </div>
    );
};

<button
    type="button"
    onClick={() =>
        handleDownloadTicket(
            booking,
            paymentMethod,
            paidAt
        )
    }
    style={{
        background: "#16803c",
        color: "#ffffff",
        border: "none",
        borderRadius: "8px",
        padding: "12px 18px",
        fontWeight: "600",
        cursor: "pointer",
        fontSize: "13px"
    }}
>
    ⬇ Download Ticket (PDF)
</button>




    // =====================================================
    // PLACEHOLDER
    // =====================================================

    const renderPlaceholder = (
        title,
        icon,
        description
    ) => {
        return (
            <div className="dashboard-content">
                <div
                    className="dashboard-card"
                    style={{
                        minHeight:
                            "400px"
                    }}
                >
                    <div className="card-header">
                        <div>
                            <h3>
                                {title}
                            </h3>

                            <p>
                                {description}
                            </p>
                        </div>

                        <div className="card-header-icon">
                            {icon}
                        </div>
                    </div>

                    <div className="empty-state">
                        <div className="empty-icon">
                            {icon}
                        </div>

                        <h4>
                            {title}
                        </h4>

                        <p>
                            This section will
                            be implemented
                            next.
                        </p>
                    </div>
                </div>
            </div>
        );
    };

    // =====================================================
    // RENDER CURRENT PAGE
    // =====================================================

    const renderPage = () => {
        switch (activePage) {
            case "home":
                return renderHome();

            case "search":
                return renderSearchTrips();

            case "available":
                return (
                    <div className="dashboard-content">
                        <div className="dashboard-card">
                            <div className="card-header">
                                <div>
                                    <h3>
                                        Available
                                        Trips
                                    </h3>

                                    <p>
                                        View
                                        scheduled
                                        trips and
                                        choose
                                        your
                                        preferred
                                        journey.
                                    </p>
                                </div>

                                <div className="card-header-icon">
                                    🚌
                                </div>
                            </div>

                            {tripsLoading && (
                                <div
                                    className="loading-state"
                                    style={{
                                        marginTop:
                                            "24px"
                                    }}
                                >
                                    Loading
                                    available
                                    trips...
                                </div>
                            )}

                            {tripsError &&
                                !tripsLoading && (
                                    <div
                                        className="error-state"
                                        style={{
                                            marginTop:
                                                "20px"
                                        }}
                                    >
                                        {
                                            tripsError
                                        }
                                    </div>
                                )}

                            {!tripsLoading &&
                                !tripsError &&
                                availableTrips.length ===
                                    0 && (
                                    <div
                                        className="empty-state"
                                        style={{
                                            marginTop:
                                                "20px"
                                        }}
                                    >
                                        <div className="empty-icon">
                                            🚌
                                        </div>

                                        <h4>
                                            No available
                                            trips
                                        </h4>

                                        <p>
                                            There
                                            are
                                            currently
                                            no
                                            scheduled
                                            trips
                                            available.
                                        </p>
                                    </div>
                                )}

                            {!tripsLoading &&
                                !tripsError &&
                                availableTrips.length >
                                    0 && (
                                    <div
                                        className="trip-results"
                                        style={{
                                            marginTop:
                                                "24px"
                                        }}
                                    >
                                        <h3 className="trip-results-title">
                                            Scheduled
                                            Trips
                                        </h3>

                                        <div className="trip-results-list">
                                            {availableTrips.map(
                                                (
                                                    trip
                                                ) => (
                                                    <div
                                                        className="trip-card"
                                                        key={
                                                            trip.id
                                                        }
                                                    >
                                                        <div className="trip-card-header">
                                                            <div className="trip-route">
                                                                {getOrigin(
                                                                    trip
                                                                )}

                                                                <span className="trip-route-arrow">
                                                                    →
                                                                </span>

                                                                {getDestination(
                                                                    trip
                                                                )}
                                                            </div>

                                                            <span className="trip-status">
                                                                {
                                                                    trip.status
                                                                }
                                                            </span>
                                                        </div>

                                                        <div className="trip-details-grid">
                                                            <div className="trip-detail">
                                                                <span>
                                                                    Travel
                                                                    Date
                                                                </span>

                                                                <strong>
                                                                    {formatDate(
                                                                        trip.travel_date
                                                                    )}
                                                                </strong>
                                                            </div>

                                                            <div className="trip-detail">
                                                                <span>
                                                                    Departure
                                                                </span>

                                                                <strong>
                                                                    {formatTime(
                                                                        trip.departure_time
                                                                    )}
                                                                </strong>
                                                            </div>

                                                            <div className="trip-detail">
                                                                <span>
                                                                    Arrival
                                                                </span>

                                                                <strong>
                                                                    {formatTime(
                                                                        trip.arrival_time
                                                                    )}
                                                                </strong>
                                                            </div>

                                                            <div className="trip-detail">
                                                                <span>
                                                                    Vehicle
                                                                </span>

                                                                <strong>
                                                                    {getVehicle(
                                                                        trip
                                                                    )}
                                                                </strong>
                                                            </div>

                                                            <div className="trip-detail">
                                                                <span>
                                                                    Available
                                                                    Seats
                                                                </span>

                                                                <strong>
                                                                    {trip.available_seats ??
                                                                        0}
                                                                    {" / "}
                                                                    {trip.total_seats ??
                                                                        trip.capacity ??
                                                                        0}
                                                                </strong>
                                                            </div>
                                                        </div>

                                                        <div className="trip-card-footer">
                                                            <div className="trip-price">
                                                                {getPrice(
                                                                    trip
                                                                )}{" "}
                                                                RWF

                                                                <span>
                                                                    per
                                                                    seat
                                                                </span>
                                                            </div>

                                                            <button
                                                                type="button"
                                                                className="small-button"
                                                                onClick={() =>
                                                                    handleSelectTrip(
                                                                        trip
                                                                    )
                                                                }
                                                            >
                                                                {Number(
                                                                    selectedTrip?.id
                                                                ) ===
                                                                Number(
                                                                    trip.id
                                                                )
                                                                    ? "✓ Trip Selected"
                                                                    : "Select Trip"}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}
                        </div>

                        {renderSeatSelection()}
                    </div>
                );

            case "bookings":
                return renderBookings();

            case "payments":
                return renderPayments();

            
                case "tickets":
    return renderTickets();



            case "profile":
                return renderProfile();

            default:
                return renderHome();
        }
    };

    // =====================================================
    // MAIN UI
    // =====================================================

    return (
        <div className="passenger-dashboard">
            <aside className="passenger-sidebar">
                <div className="brand">
                    <div className="brand-icon">
                        🚌
                    </div>

                    <div>
                        <h2>
                            BookRide
                        </h2>

                        <span>
                            Smart Transport
                            Booking
                        </span>
                    </div>
                </div>

                <nav className="sidebar-navigation">
                    <p className="navigation-title">
                        MAIN MENU
                    </p>

                    <button
                        className={`navigation-item ${
                            activePage ===
                            "home"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "home"
                            )
                        }
                    >
                        <span>⌂</span>
                        <span>
                            Home
                        </span>
                    </button>

                    <button
                        className={`navigation-item ${
                            activePage ===
                            "search"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "search"
                            )
                        }
                    >
                        <span>🔎</span>
                        <span>
                            Search Trips
                        </span>
                    </button>

                    <button
                        className={`navigation-item ${
                            activePage ===
                            "available"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "available"
                            )
                        }
                    >
                        <span>🚌</span>
                        <span>
                            Available
                            Trips
                        </span>
                    </button>

                    <p className="navigation-title">
                        MY JOURNEY
                    </p>

                    <button
                        className={`navigation-item ${
                            activePage ===
                            "bookings"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "bookings"
                            )
                        }
                    >
                        <span>🎫</span>
                        <span>
                            My Bookings
                        </span>
                    </button>

                    <button
                        className={`navigation-item ${
                            activePage ===
                            "payments"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "payments"
                            )
                        }
                    >
                        <span>💳</span>
                        <span>
                            Payments
                        </span>
                    </button>

                    <button
                        className={`navigation-item ${
                            activePage ===
                            "tickets"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "tickets"
                            )
                        }
                    >
                        <span>🎟️</span>
                        <span>
                            Tickets
                        </span>
                    </button>

                    <p className="navigation-title">
                        ACCOUNT
                    </p>

                    <button
                        className={`navigation-item ${
                            activePage ===
                            "profile"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "profile"
                            )
                        }
                    >
                        <span>👤</span>
                        <span>
                            Profile
                        </span>
                    </button>
                </nav>

                <div className="sidebar-bottom">
                    <button
                        className="logout-button"
                        onClick={
                            handleLogout
                        }
                    >
                        <span>
                            ↪
                        </span>

                        <span>
                            Logout
                        </span>
                    </button>
                </div>
            </aside>

            <main className="passenger-main">
                <header className="topbar">
                    <div className="topbar-left">
                        <h1>
                            {getPageTitle()}
                        </h1>

                        <p>
                            Manage your
                            journey with
                            BookRide
                        </p>
                    </div>

                    <div className="mobile-brand">
                        <div className="brand-icon">
                            🚌
                        </div>

                        <strong>
                            BookRide
                        </strong>
                    </div>

                    <div className="topbar-right">
                        <button
                            className="notification-button"
                            type="button"
                        >
                            🔔
                        </button>

                        <div className="user-profile">
                            <div className="user-avatar">
                                {getUserInitials()}
                            </div>

                            <div className="user-details">
                                <strong>
                                    {getUserName()}
                                </strong>

                                <span>
                                    Passenger
                                </span>
                            </div>
                        </div>
                    </div>
                </header>

                {renderPage()}
            </main>
        </div>
    );
}

export default PassengerDashboard;

