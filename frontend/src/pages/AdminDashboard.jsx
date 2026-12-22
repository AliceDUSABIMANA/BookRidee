              import { useState, useEffect } from "react";
import "./AdminDashboard.css";

function AdminDashboard() {
    const [activePage, setActivePage] = useState("dashboard");



    const [statistics, setStatistics] = useState({
        passengers: 0,
        vehicles: 0,
        trips: 0,
        bookings: 0
    });

    const [passengers, setPassengers] = useState([]);
    const [passengersLoading, setPassengersLoading] = useState(false);
    const [passengersError, setPassengersError] = useState("");

    const [vehicles, setVehicles] = useState([]);
    const [vehiclesLoading, setVehiclesLoading] = useState(false);
    const [vehiclesError, setVehiclesError] = useState("");

    const [showVehicleForm, setShowVehicleForm] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState(null);

    const [vehicleForm, setVehicleForm] = useState({
        vehicle_number: "",
        vehicle_type: "",
        capacity: "",
        status: "active"
    });

    const [vehicleFormLoading, setVehicleFormLoading] = useState(false);
    const [vehicleMessage, setVehicleMessage] = useState("");
    const [vehicleMessageType, setVehicleMessageType] = useState("");

    const [trips, setTrips] = useState([]);
    const [tripsLoading, setTripsLoading] = useState(false);
    const [tripsError, setTripsError] = useState("");

    const [provinces, setProvinces] = useState([]);

    const [originDistricts, setOriginDistricts] = useState([]);
    const [destinationDistricts, setDestinationDistricts] = useState([]);

    const [provincesLoading, setProvincesLoading] = useState(false);
    const [originDistrictsLoading, setOriginDistrictsLoading] =
        useState(false);
    const [destinationDistrictsLoading, setDestinationDistrictsLoading] =
        useState(false);

    const [showTripForm, setShowTripForm] = useState(false);
    const [editingTrip, setEditingTrip] = useState(null);

    const [tripForm, setTripForm] = useState({
        vehicle_id: "",
        origin_province_id: "",
        origin_district_id: "",
        destination_province_id: "",
        destination_district_id: "",
        travel_date: "",
        departure_time: "",
        arrival_time: "",
        price: "",
        status: "scheduled"
    });

    const [tripFormLoading, setTripFormLoading] = useState(false);
    const [tripMessage, setTripMessage] = useState("");
    const [tripMessageType, setTripMessageType] = useState("");

    const [showSeatModal, setShowSeatModal] = useState(false);
    const [selectedTrip, setSelectedTrip] = useState(null);

    const [tripSeats, setTripSeats] = useState([]);
    const [tripSeatsLoading, setTripSeatsLoading] = useState(false);
    const [tripSeatsError, setTripSeatsError] = useState("");

    const [bookings, setBookings] = useState([]);
    const [bookingsLoading, setBookingsLoading] = useState(false);
    const [bookingsError, setBookingsError] = useState("");

    const [bookingSearch, setBookingSearch] = useState("");
    const [bookingStatusFilter, setBookingStatusFilter] =
        useState("all");
    const [paymentStatusFilter, setPaymentStatusFilter] =
        useState("all");

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showBookingDetails, setShowBookingDetails] =
        useState(false);

    const [bookingStatusLoading, setBookingStatusLoading] =
        useState(false);
       

 const [reports, setReports] = useState(null);
const [reportsLoading, setReportsLoading] = useState(false);
const [reportsError, setReportsError] = useState("");
const [reportsUpdatedAt, setReportsUpdatedAt] = useState(null);

    // =====================================================
    // PAYMENT STATES
    // ONLY PAYMENT FUNCTIONALITY
    // =====================================================

    const [payments, setPayments] = useState([]);
    const [paymentsLoading, setPaymentsLoading] = useState(false);
    const [paymentsError, setPaymentsError] = useState("");

    const [paymentSearch, setPaymentSearch] = useState("");
    const [paymentsStatusFilter, setPaymentsStatusFilter] =
        useState("all");
    const [paymentMethodFilter, setPaymentMethodFilter] =
        useState("all");

    const [selectedPayment, setSelectedPayment] = useState(null);
    const [showPaymentDetails, setShowPaymentDetails] =
        useState(false);

        // =====================================================
// DIGITAL TICKETS STATES
// =====================================================

const [tickets, setTickets] = useState([]);
const [ticketsLoading, setTicketsLoading] = useState(false);
const [ticketsError, setTicketsError] = useState("");

const [ticketSearch, setTicketSearch] = useState("");
const [ticketStatusFilter, setTicketStatusFilter] =
    useState("all");

const [selectedTicket, setSelectedTicket] = useState(null);
const [showTicketDetails, setShowTicketDetails] =
    useState(false);

    const user = JSON.parse(
        localStorage.getItem("bookride_user")
    );

    // =====================================================
    // FETCH DASHBOARD STATISTICS
    // =====================================================

    useEffect(() => {
        const fetchStatistics = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/admin/dashboard-statistics"
                );

                if (!response.ok) {
                    throw new Error(
                        "Failed to fetch dashboard statistics."
                    );
                }

                const data = await response.json();

                setStatistics(data);

            } catch (error) {
                console.error(
                    "Error loading dashboard statistics:",
                    error
                );
            }
        };

        fetchStatistics();

    }, []);

    // =====================================================
    // FETCH PASSENGERS
    // =====================================================

    useEffect(() => {
        if (activePage !== "passengers") {
            return;
        }

        const fetchPassengers = async () => {
            try {
                setPassengersLoading(true);
                setPassengersError("");

                const response = await fetch(
                    "http://localhost:5000/api/admin/passengers"
                );

                if (!response.ok) {
                    throw new Error(
                        "Failed to fetch passengers."
                    );
                }

                const data = await response.json();

                setPassengers(
                    data.passengers || []
                );

            } catch (error) {
                console.error(
                    "Error loading passengers:",
                    error
                );

                setPassengersError(
                    "Failed to load passengers."
                );

            } finally {
                setPassengersLoading(false);
            }
        };

        fetchPassengers();

    }, [activePage]);

    // =====================================================
    // FETCH VEHICLES
    // =====================================================

    const fetchVehicles = async () => {
        try {
            setVehiclesLoading(true);
            setVehiclesError("");

            const response = await fetch(
                "http://localhost:5000/api/vehicles"
            );

            if (!response.ok) {
                throw new Error(
                    "Failed to fetch vehicles."
                );
            }

            const data = await response.json();

            setVehicles(data || []);

        } catch (error) {
            console.error(
                "Error loading vehicles:",
                error
            );

            setVehiclesError(
                "Failed to load vehicles."
            );

        } finally {
            setVehiclesLoading(false);
        }
    };

    useEffect(() => {
        if (activePage !== "vehicles") {
            return;
        }

        fetchVehicles();

    }, [activePage]);

    // =====================================================
    // VEHICLE FORM INPUT
    // =====================================================

    const handleVehicleInputChange = (event) => {
        const { name, value } = event.target;

        setVehicleForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // =====================================================
    // OPEN ADD VEHICLE FORM
    // =====================================================

    const openAddVehicleForm = () => {
        setEditingVehicle(null);

        setVehicleForm({
            vehicle_number: "",
            vehicle_type: "",
            capacity: "",
            status: "active"
        });

        setVehicleMessage("");
        setVehicleMessageType("");

        setShowVehicleForm(true);
    };

    // =====================================================
    // OPEN EDIT VEHICLE FORM
    // =====================================================

    const openEditVehicleForm = (vehicle) => {
        setEditingVehicle(vehicle);

        setVehicleForm({
            vehicle_number:
                vehicle.vehicle_number || "",
            vehicle_type:
                vehicle.vehicle_type || "",
            capacity:
                vehicle.capacity || "",
            status:
                vehicle.status || "active"
        });

        setVehicleMessage("");
        setVehicleMessageType("");

        setShowVehicleForm(true);
    };

    // =====================================================
    // CLOSE VEHICLE FORM
    // =====================================================

    const closeVehicleForm = () => {
        setShowVehicleForm(false);
        setEditingVehicle(null);

        setVehicleForm({
            vehicle_number: "",
            vehicle_type: "",
            capacity: "",
            status: "active"
        });

        setVehicleMessage("");
        setVehicleMessageType("");
    };

    // =====================================================
    // ADD / UPDATE VEHICLE
    // =====================================================

    const handleVehicleSubmit = async (event) => {
        event.preventDefault();

        setVehicleFormLoading(true);
        setVehicleMessage("");
        setVehicleMessageType("");

        try {
            const url = editingVehicle
                ? `http://localhost:5000/api/vehicles/${editingVehicle.id}`
                : "http://localhost:5000/api/vehicles";

            const method = editingVehicle
                ? "PUT"
                : "POST";

            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    vehicle_number:
                        vehicleForm.vehicle_number.trim(),

                    vehicle_type:
                        vehicleForm.vehicle_type.trim(),

                    capacity:
                        Number(vehicleForm.capacity),

                    status:
                        vehicleForm.status
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to save vehicle."
                );
            }

            setVehicleMessage(
                data.message ||
                (
                    editingVehicle
                        ? "Vehicle updated successfully."
                        : "Vehicle added successfully."
                )
            );

            setVehicleMessageType("success");

            await fetchVehicles();

            const statisticsResponse = await fetch(
                "http://localhost:5000/api/admin/dashboard-statistics"
            );

            if (statisticsResponse.ok) {
                const statisticsData =
                    await statisticsResponse.json();

                setStatistics(statisticsData);
            }

            setTimeout(() => {
                closeVehicleForm();
            }, 1000);

        } catch (error) {
            console.error(
                "Error saving vehicle:",
                error
            );

            setVehicleMessage(
                error.message ||
                "Failed to save vehicle."
            );

            setVehicleMessageType("error");

        } finally {
            setVehicleFormLoading(false);
        }
    };

    // =====================================================
    // ACTIVATE / DEACTIVATE VEHICLE
    // =====================================================

    const handleVehicleStatusChange = async (
        vehicle
    ) => {
        const newStatus =
            vehicle.status === "active"
                ? "inactive"
                : "active";

        const actionText =
            newStatus === "active"
                ? "activate"
                : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${actionText} ${vehicle.vehicle_number}?`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/vehicles/${vehicle.id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to update vehicle status."
                );
            }

            await fetchVehicles();

        } catch (error) {
            console.error(
                "Error updating vehicle status:",
                error
            );

            alert(
                error.message ||
                "Failed to update vehicle status."
            );
        }
    };

    // =====================================================
    // DELETE VEHICLE
    // =====================================================

    const handleDeleteVehicle = async (
        vehicle
    ) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${vehicle.vehicle_number}?`
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/vehicles/${vehicle.id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to delete vehicle."
                );
            }

            alert(
                data.message ||
                "Vehicle deleted successfully."
            );

            await fetchVehicles();

            const statisticsResponse = await fetch(
                "http://localhost:5000/api/admin/dashboard-statistics"
            );

            if (statisticsResponse.ok) {
                const statisticsData =
                    await statisticsResponse.json();

                setStatistics(statisticsData);
            }

        } catch (error) {
            console.error(
                "Error deleting vehicle:",
                error
            );

            alert(
                error.message ||
                "Failed to delete vehicle."
            );
        }
    };

    // =====================================================
    // FETCH TRIPS
    // =====================================================

    const fetchTrips = async () => {
        try {
            setTripsLoading(true);
            setTripsError("");

            const response = await fetch(
                "http://localhost:5000/api/trips"
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to fetch trips."
                );
            }

            setTrips(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {
            console.error(
                "Error loading trips:",
                error
            );

            setTripsError(
                error.message ||
                "Failed to load trips."
            );

        } finally {
            setTripsLoading(false);
        }
    };

    // =====================================================
    // FETCH PROVINCES
    // =====================================================

    const fetchProvinces = async () => {
        try {
            setProvincesLoading(true);

            const response = await fetch(
                "http://localhost:5000/api/provinces"
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to fetch provinces."
                );
            }

            setProvinces(
                Array.isArray(data)
                    ? data
                    : data.provinces || []
            );

        } catch (error) {
            console.error(
                "Error loading provinces:",
                error
            );

            setProvinces([]);

        } finally {
            setProvincesLoading(false);
        }
    };

    // =====================================================
    // FETCH ORIGIN DISTRICTS
    // =====================================================

    const fetchOriginDistricts = async (
        provinceId
    ) => {
        if (!provinceId) {
            setOriginDistricts([]);
            return;
        }

        try {
            setOriginDistrictsLoading(true);

            const response = await fetch(
                `http://localhost:5000/api/districts/province/${provinceId}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to fetch origin districts."
                );
            }

            setOriginDistricts(
                Array.isArray(data)
                    ? data
                    : data.districts || []
            );

        } catch (error) {
            console.error(
                "Error loading origin districts:",
                error
            );

            setOriginDistricts([]);

        } finally {
            setOriginDistrictsLoading(false);
        }
    };

    // =====================================================
    // FETCH DESTINATION DISTRICTS
    // =====================================================

    const fetchDestinationDistricts = async (
        provinceId
    ) => {
        if (!provinceId) {
            setDestinationDistricts([]);
            return;
        }

        try {
            setDestinationDistrictsLoading(true);

            const response = await fetch(
                `http://localhost:5000/api/districts/province/${provinceId}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to fetch destination districts."
                );
            }

            setDestinationDistricts(
                Array.isArray(data)
                    ? data
                    : data.districts || []
            );

        } catch (error) {
            console.error(
                "Error loading destination districts:",
                error
            );

            setDestinationDistricts([]);

        } finally {
            setDestinationDistrictsLoading(false);
        }
    };

    // =====================================================
    // LOAD TRIPS, PROVINCES AND VEHICLES
    // =====================================================

    useEffect(() => {
        if (activePage !== "trips") {
            return;
        }

        fetchTrips();
        fetchProvinces();
        fetchVehicles();

    }, [activePage]);

    // =====================================================
    // TRIP FORM INPUT
    // =====================================================

    const handleTripInputChange = (event) => {
        const { name, value } = event.target;

        if (name === "origin_province_id") {
            setTripForm((previous) => ({
                ...previous,
                origin_province_id: value,
                origin_district_id: ""
            }));

            setOriginDistricts([]);

            if (value) {
                fetchOriginDistricts(value);
            }

            return;
        }

        if (name === "destination_province_id") {
            setTripForm((previous) => ({
                ...previous,
                destination_province_id: value,
                destination_district_id: ""
            }));

            setDestinationDistricts([]);

            if (value) {
                fetchDestinationDistricts(value);
            }

            return;
        }

        setTripForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // =====================================================
    // OPEN ADD TRIP FORM
    // =====================================================

    const openAddTripForm = () => {
        setEditingTrip(null);

        setTripForm({
            vehicle_id: "",
            origin_province_id: "",
            origin_district_id: "",
            destination_province_id: "",
            destination_district_id: "",
            travel_date: "",
            departure_time: "",
            arrival_time: "",
            price: "",
            status: "scheduled"
        });

        setOriginDistricts([]);
        setDestinationDistricts([]);

        setTripMessage("");
        setTripMessageType("");

        setShowTripForm(true);
    };

    // =====================================================
    // OPEN EDIT TRIP FORM
    // =====================================================

    const openEditTripForm = async (
        trip
    ) => {
        setEditingTrip(trip);

        const originProvinceId =
            trip.origin_province_id || "";

        const destinationProvinceId =
            trip.destination_province_id || "";

        setTripForm({
            vehicle_id:
                trip.vehicle_id || "",

            origin_province_id:
                originProvinceId,

            origin_district_id:
                trip.origin_district_id || "",

            destination_province_id:
                destinationProvinceId,

            destination_district_id:
                trip.destination_district_id || "",

            travel_date:
                trip.travel_date
                    ? new Date(
                          trip.travel_date
                      )
                          .toISOString()
                          .split("T")[0]
                    : "",

            departure_time:
                trip.departure_time
                    ? String(
                          trip.departure_time
                      ).slice(0, 5)
                    : "",

            arrival_time:
                trip.arrival_time
                    ? String(
                          trip.arrival_time
                      ).slice(0, 5)
                    : "",

            price:
                trip.price || "",

            status:
                trip.status || "scheduled"
        });

        setOriginDistricts([]);
        setDestinationDistricts([]);

        setTripMessage("");
        setTripMessageType("");

        setShowTripForm(true);

        if (originProvinceId) {
            await fetchOriginDistricts(
                originProvinceId
            );
        }

        if (destinationProvinceId) {
            await fetchDestinationDistricts(
                destinationProvinceId
            );
        }
    };

    // =====================================================
    // CLOSE TRIP FORM
    // =====================================================

    const closeTripForm = () => {
        setShowTripForm(false);
        setEditingTrip(null);

        setTripForm({
            vehicle_id: "",
            origin_province_id: "",
            origin_district_id: "",
            destination_province_id: "",
            destination_district_id: "",
            travel_date: "",
            departure_time: "",
            arrival_time: "",
            price: "",
            status: "scheduled"
        });

        setOriginDistricts([]);
        setDestinationDistricts([]);

        setTripMessage("");
        setTripMessageType("");
    };

    // =====================================================
    // ADD / UPDATE TRIP
    // =====================================================

    const handleTripSubmit = async (
        event
    ) => {
        event.preventDefault();

        if (
            Number(
                tripForm.origin_district_id
            ) ===
            Number(
                tripForm.destination_district_id
            )
        ) {
            setTripMessage(
                "Origin and destination must be different."
            );

            setTripMessageType("error");

            return;
        }

        setTripFormLoading(true);
        setTripMessage("");
        setTripMessageType("");

        try {
            const url = editingTrip
                ? `http://localhost:5000/api/trips/${editingTrip.id}`
                : "http://localhost:5000/api/trips";

            const method = editingTrip
                ? "PUT"
                : "POST";

            const response = await fetch(
                url,
                {
                    method: method,

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        vehicle_id:
                            Number(
                                tripForm.vehicle_id
                            ),

                        origin_district_id:
                            Number(
                                tripForm.origin_district_id
                            ),

                        destination_district_id:
                            Number(
                                tripForm.destination_district_id
                            ),

                        travel_date:
                            tripForm.travel_date,

                        departure_time:
                            tripForm.departure_time,

                        arrival_time:
                            tripForm.arrival_time,

                        price:
                            Number(
                                tripForm.price
                            ),

                        status:
                            tripForm.status
                    })
                }
            );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to save trip."
                );
            }

            setTripMessage(
                data.message ||
                (
                    editingTrip
                        ? "Trip updated successfully."
                        : "Trip added successfully. Seats are generated according to the selected vehicle capacity."
                )
            );

            setTripMessageType(
                "success"
            );

            await fetchTrips();

            const statisticsResponse =
                await fetch(
                    "http://localhost:5000/api/admin/dashboard-statistics"
                );

            if (statisticsResponse.ok) {
                const statisticsData =
                    await statisticsResponse.json();

                setStatistics(
                    statisticsData
                );
            }

            setTimeout(() => {
                closeTripForm();
            }, 1000);

        } catch (error) {
            console.error(
                "Error saving trip:",
                error
            );

            setTripMessage(
                error.message ||
                "Failed to save trip."
            );

            setTripMessageType(
                "error"
            );

        } finally {
            setTripFormLoading(
                false
            );
        }
    };

    // =====================================================
    // DELETE TRIP
    // =====================================================

    const handleDeleteTrip = async (
        trip
    ) => {
        const confirmed =
            window.confirm(
                `Are you sure you want to delete trip #${trip.id} (${trip.origin} → ${trip.destination})?`
            );

        if (!confirmed) {
            return;
        }

        try {
            const response =
                await fetch(
                    `http://localhost:5000/api/trips/${trip.id}`,
                    {
                        method: "DELETE"
                    }
                );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to delete trip."
                );
            }

            alert(
                data.message ||
                "Trip deleted successfully."
            );

            await fetchTrips();

            const statisticsResponse =
                await fetch(
                    "http://localhost:5000/api/admin/dashboard-statistics"
                );

            if (statisticsResponse.ok) {
                const statisticsData =
                    await statisticsResponse.json();

                setStatistics(
                    statisticsData
                );
            }

        } catch (error) {
            console.error(
                "Error deleting trip:",
                error
            );

            alert(
                error.message ||
                "Failed to delete trip."
            );
        }
    };

    // =====================================================
    // FETCH SEATS FOR A SPECIFIC TRIP
    // =====================================================

    const fetchTripSeats = async (
        trip
    ) => {
        try {
            setTripSeatsLoading(
                true
            );

            setTripSeatsError("");

            const response =
                await fetch(
                    `http://localhost:5000/api/trips/${trip.id}/seats`
                );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to fetch seats for this trip."
                );
            }

            if (Array.isArray(data)) {
                setTripSeats(data);

            } else if (
                Array.isArray(data.seats)
            ) {
                setTripSeats(
                    data.seats
                );

            } else {
                setTripSeats([]);
            }

        } catch (error) {
            console.error(
                "Error loading trip seats:",
                error
            );

            setTripSeatsError(
                error.message ||
                "Failed to load seats for this trip."
            );

            setTripSeats([]);

        } finally {
            setTripSeatsLoading(
                false
            );
        }
    };

    // =====================================================
    // OPEN MANAGE SEATS
    // =====================================================

    const openManageSeats = async (
        trip
    ) => {
        setSelectedTrip(trip);
        setTripSeats([]);
        setTripSeatsError("");
        setShowSeatModal(true);

        await fetchTripSeats(
            trip
        );
    };

    // =====================================================
    // CLOSE MANAGE SEATS
    // =====================================================

    const closeSeatModal = () => {
        setShowSeatModal(false);
        setSelectedTrip(null);
        setTripSeats([]);
        setTripSeatsError("");
        setTripSeatsLoading(false);
    };

    // =====================================================
    // SEAT COUNTS
    // =====================================================

    const totalSeats =
        tripSeats.length;

    const availableSeats =
        tripSeats.filter(
            (seat) =>
                String(
                    seat.status
                ).toLowerCase() ===
                "available"
        ).length;

    const bookedSeats =
        tripSeats.filter(
            (seat) =>
                String(
                    seat.status
                ).toLowerCase() ===
                "booked"
        ).length;

    // =====================================================
    // BOOKING MANAGEMENT
    // =====================================================

    const fetchBookings =
        async () => {
            try {
                setBookingsLoading(
                    true
                );

                setBookingsError("");

                const response =
                    await fetch(
                        "http://localhost:5000/api/bookings/admin/all"
                    );

                const data =
                    await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Failed to fetch bookings."
                    );
                }

                setBookings(
                    Array.isArray(data)
                        ? data
                        : Array.isArray(
                              data.bookings
                          )
                            ? data.bookings
                            : []
                );

            } catch (error) {
                console.error(
                    "Error loading bookings:",
                    error
                );

                setBookingsError(
                    error.message ||
                    "Failed to load bookings."
                );

            } finally {
                setBookingsLoading(
                    false
                );
            }
        };

    useEffect(() => {
        if (
            activePage !==
            "bookings"
        ) {
            return;
        }

        fetchBookings();

    }, [activePage]);

    // =====================================================
    // VIEW BOOKING DETAILS
    // =====================================================

    const openBookingDetails =
        async (booking) => {
            try {
                const response =
                    await fetch(
                        `http://localhost:5000/api/bookings/admin/${booking.id}`
                    );

                const data =
                    await response.json();

                if (response.ok) {
                    setSelectedBooking(
                        data.booking ||
                        data
                    );
                } else {
                    setSelectedBooking(
                        booking
                    );
                }

            } catch (error) {
                console.error(
                    "Error loading booking details:",
                    error
                );

                setSelectedBooking(
                    booking
                );
            }

            setShowBookingDetails(
                true
            );
        };

    const closeBookingDetails =
        () => {
            setSelectedBooking(
                null
            );

            setShowBookingDetails(
                false
            );
        };

    // =====================================================
    // UPDATE BOOKING STATUS
    // =====================================================

    const updateBookingStatus =
        async (
            booking,
            newStatus
        ) => {
            if (
                !booking ||
                !newStatus
            ) {
                return;
            }

            if (
                booking.booking_status ===
                newStatus
            ) {
                return;
            }

            const confirmed =
                window.confirm(
                    `Are you sure you want to change booking ${
                        booking.booking_reference ||
                        `#${booking.id}`
                    } to ${newStatus}?`
                );

            if (!confirmed) {
                return;
            }

            try {
                setBookingStatusLoading(
                    true
                );

                const response =
                    await fetch(
                        `http://localhost:5000/api/bookings/admin/${booking.id}/status`,
                        {
                            method:
                                "PATCH",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    {
                                        booking_status:
                                            newStatus
                                    }
                                )
                        }
                    );

                const data =
                    await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Failed to update booking status."
                    );
                }

                await fetchBookings();

                if (
                    selectedBooking &&
                    selectedBooking.id ===
                        booking.id
                ) {
                    setSelectedBooking(
                        (previous) =>
                            previous
                                ? {
                                      ...previous,
                                      booking_status:
                                          newStatus
                                  }
                                : previous
                    );
                }

            } catch (error) {
                console.error(
                    "Error updating booking status:",
                    error
                );

                alert(
                    error.message ||
                    "Failed to update booking status."
                );

            } finally {
                setBookingStatusLoading(
                    false
                );
            }
        };

    // =====================================================
    // FILTER BOOKINGS
    // =====================================================

    const filteredBookings =
        bookings.filter(
            (booking) => {
                const search =
                    bookingSearch
                        .trim()
                        .toLowerCase();

                const matchesSearch =
                    !search ||
                    String(
                        booking.id ||
                            ""
                    )
                        .toLowerCase()
                        .includes(
                            search
                        ) ||
                    String(
                        booking.booking_reference ||
                            ""
                    )
                        .toLowerCase()
                        .includes(
                            search
                        ) ||
                    String(
                        booking.passenger_name ||
                            ""
                    )
                        .toLowerCase()
                        .includes(
                            search
                        ) ||
                    String(
                        booking.passenger_email ||
                            ""
                    )
                        .toLowerCase()
                        .includes(
                            search
                        ) ||
                    String(
                        booking.origin ||
                            ""
                    )
                        .toLowerCase()
                        .includes(
                            search
                        ) ||
                    String(
                        booking.destination ||
                            ""
                    )
                        .toLowerCase()
                        .includes(
                            search
                        ) ||
                    String(
                        booking.vehicle_number ||
                            ""
                    )
                        .toLowerCase()
                        .includes(
                            search
                        ) ||
                    String(
                        booking.seat_number ||
                            ""
                    )
                        .toLowerCase()
                        .includes(
                            search
                        );

                const bookingStatus =
                    String(
                        booking.booking_status ||
                            ""
                    ).toLowerCase();

                const paymentStatus =
                    String(
                        booking.payment_status ||
                            ""
                    ).toLowerCase();

                return (
                    matchesSearch &&
                    (
                        bookingStatusFilter ===
                            "all" ||
                        bookingStatus ===
                            bookingStatusFilter
                    ) &&
                    (
                        paymentStatusFilter ===
                            "all" ||
                        paymentStatus ===
                            paymentStatusFilter
                    )
                );
            }
        );

    // =====================================================
    // PAYMENT MANAGEMENT
    // ONLY PAYMENT FUNCTIONALITY
    // =====================================================

    const fetchPayments = async () => {
        try {
            setPaymentsLoading(true);
            setPaymentsError("");

            const response = await fetch(
                "http://localhost:5000/api/payments/admin/all"
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to fetch payments."
                );
            }

            setPayments(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data.payments)
                        ? data.payments
                        : []
            );

        } catch (error) {
            console.error(
                "Error loading payments:",
                error
            );

            setPaymentsError(
                error.message ||
                "Failed to load payments."
            );

        } finally {
            setPaymentsLoading(false);
        }
    };

    useEffect(() => {
        if (activePage !== "payments") {
            return;
        }

        fetchPayments();

    }, [activePage]);

    // =====================================================
    // VIEW PAYMENT DETAILS
    // =====================================================

    const openPaymentDetails = async (payment) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/payments/admin/${payment.id}`
            );

            const data = await response.json();

            if (response.ok) {
                setSelectedPayment(
                    data.payment || data
                );
            } else {
                setSelectedPayment(payment);
            }

        } catch (error) {
            console.error(
                "Error loading payment details:",
                error
            );

            setSelectedPayment(payment);
        }

        setShowPaymentDetails(true);
    };

    const closePaymentDetails = () => {
        setSelectedPayment(null);
        setShowPaymentDetails(false);
    };

    // =====================================================
    // FILTER PAYMENTS
    // =====================================================

    const filteredPayments = payments.filter(
        (payment) => {
            const search =
                paymentSearch
                    .trim()
                    .toLowerCase();

            const matchesSearch =
                !search ||
                String(
                    payment.id ||
                    ""
                )
                    .toLowerCase()
                    .includes(search) ||
                String(
                    payment.booking_reference ||
                    ""
                )
                    .toLowerCase()
                    .includes(search) ||
                String(
                    payment.passenger_name ||
                    ""
                )
                    .toLowerCase()
                    .includes(search) ||
                String(
                    payment.passenger_email ||
                    ""
                )
                    .toLowerCase()
                    .includes(search) ||
                String(
                    payment.transaction_reference ||
                    ""
                )
                    .toLowerCase()
                    .includes(search);

            const status =
                String(
                    payment.payment_status ||
                    ""
                ).toLowerCase();

            const method =
                String(
                    payment.payment_method ||
                    ""
                ).toLowerCase();

            return (
                matchesSearch &&
                (
                    paymentsStatusFilter ===
                        "all" ||
                    status ===
                        paymentsStatusFilter
                ) &&
                (
                    paymentMethodFilter ===
                        "all" ||
                    method ===
                        paymentMethodFilter
                )
            );
        }
    );
// =====================================================
// DIGITAL TICKETS MANAGEMENT
// =====================================================

const fetchTickets = async () => {
    try {
        setTicketsLoading(true);
        setTicketsError("");

        const response = await fetch(
            "http://localhost:5000/api/tickets/admin/all"
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                "Failed to load digital tickets."
            );
        }

        setTickets(
            Array.isArray(data)
                ? data
                : Array.isArray(data.tickets)
                    ? data.tickets
                    : []
        );

    } catch (error) {
        console.error(
            "Error loading digital tickets:",
            error
        );

        setTicketsError(
            error.message ||
            "Failed to load digital tickets."
        );

    } finally {
        setTicketsLoading(false);
    }
};


// =====================================================
// LOAD TICKETS WHEN ADMIN OPENS TICKETS SECTION
// =====================================================

useEffect(() => {
    if (activePage !== "tickets") {
        return;
    }

    fetchTickets();

}, [activePage]);


// =====================================================
// FILTER DIGITAL TICKETS
// =====================================================

const filteredTickets = tickets.filter(
    (ticket) => {

        const search =
            ticketSearch
                .trim()
                .toLowerCase();

        const matchesSearch =
            !search ||
            String(
                ticket.ticket_number ||
                ""
            )
                .toLowerCase()
                .includes(search) ||

            String(
                ticket.booking_reference ||
                ""
            )
                .toLowerCase()
                .includes(search) ||

            String(
                ticket.passenger_name ||
                ""
            )
                .toLowerCase()
                .includes(search) ||

            String(
                ticket.email ||
                ticket.passenger_email ||
                ""
            )
                .toLowerCase()
                .includes(search) ||

            String(
                ticket.origin ||
                ""
            )
                .toLowerCase()
                .includes(search) ||

            String(
                ticket.destination ||
                ""
            )
                .toLowerCase()
                .includes(search);

        const ticketStatus =
            String(
                ticket.ticket_status ||
                ""
            ).toLowerCase();

        return (
            matchesSearch &&
            (
                ticketStatusFilter ===
                    "all" ||
                ticketStatus ===
                    ticketStatusFilter
            )
        );
    }
);


// =====================================================
// VIEW DIGITAL TICKET DETAILS
// =====================================================

const openTicketDetails = (
    ticket
) => {
    setSelectedTicket(ticket);
    setShowTicketDetails(true);
};


const closeTicketDetails = () => {
    setSelectedTicket(null);
    setShowTicketDetails(false);
};



    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        localStorage.removeItem(
            "bookride_user"
        );

        window.location.href =
            "/login";
    };

    const adminName = user
        ? `${user.first_name} ${user.last_name}`
        : "Administrator";
// =====================================================
// REPORT FUNCTIONS
// =====================================================

const fetchReports = async () => {

    try {

        setReportsLoading(true);
        setReportsError("");

        const response = await fetch(
            "http://localhost:5000/api/admin/reports"
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load reports."
            );

        }

        setReports(data);

        setReportsUpdatedAt(
            new Date()
        );

    } catch (error) {

        console.error(
            "Error loading reports:",
            error
        );

        setReportsError(
            error.message ||
            "Failed to load reports."
        );

    } finally {

        setReportsLoading(false);

    }

};



// =====================================================
// AUTOMATIC REPORT REFRESH
// =====================================================

useEffect(() => {

    if (activePage !== "reports") {
        return;
    }

    fetchReports();

    const interval = setInterval(() => {

        fetchReports();

    }, 5000);

    return () => {

        clearInterval(interval);

    };

}, [activePage]);


    // =====================================================
    // RENDER PAGE
    // =====================================================

    const renderPage = () => {

        // =====================================================
        // DASHBOARD
        // =====================================================

        if (
            activePage ===
            "dashboard"
        ) {
            return (
                <section className="admin-content">

                    <div className="admin-welcome">

                        <div>
                            <p className="admin-welcome-label">
                                ADMINISTRATION
                            </p>

                            <h2>
                                Welcome to BookRide!
                            </h2>

                            <p>
                                Manage passengers, vehicles, trips,
                                bookings and payments from one place.
                            </p>
                        </div>

                        <div className="admin-welcome-icon">
                            ⚙
                        </div>

                    </div>

                    <div className="admin-statistics-grid">

                        <div className="admin-stat-card">

                            <div className="admin-stat-icon">
                                ◯
                            </div>

                            <div>
                                <span>
                                    Total Passengers
                                </span>

                                <strong>
                                    {statistics.passengers}
                                </strong>
                            </div>

                        </div>

                        <div className="admin-stat-card">

                            <div className="admin-stat-icon">
                                ▣
                            </div>

                            <div>
                                <span>
                                    Total Vehicles
                                </span>

                                <strong>
                                    {statistics.vehicles}
                                </strong>
                            </div>

                        </div>

                        <div className="admin-stat-card">

                            <div className="admin-stat-icon">
                                ▤
                            </div>

                            <div>
                                <span>
                                    Total Trips
                                </span>

                                <strong>
                                    {statistics.trips}
                                </strong>
                            </div>

                        </div>

                        <div className="admin-stat-card">

                            <div className="admin-stat-icon">
                                ☷
                            </div>

                            <div>
                                <span>
                                    Total Bookings
                                </span>

                                <strong>
                                    {statistics.bookings}
                                </strong>
                            </div>

                        </div>

                    </div>

                    <div className="admin-dashboard-grid">

                        <section className="admin-card">

                            <div className="admin-card-header">

                                <div>
                                    <h3>
                                        Quick Overview
                                    </h3>

                                    <p>
                                        Current system activity
                                    </p>
                                </div>

                                <span>
                                    ◈
                                </span>

                            </div>

                            <div className="admin-overview-list">

                                <div>
                                    <span>
                                        Scheduled Trips
                                    </span>

                                    <strong>
                                        {statistics.trips}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Pending Bookings
                                    </span>

                                    <strong>
                                        0
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Completed Trips
                                    </span>

                                    <strong>
                                        0
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Total Payments
                                    </span>

                                    <strong>
                                        0 RWF
                                    </strong>
                                </div>

                            </div>

                        </section>

                        <section className="admin-card">

                            <div className="admin-card-header">

                                <div>
                                    <h3>
                                        Recent Activity
                                    </h3>

                                    <p>
                                        Latest system activities
                                    </p>
                                </div>

                                <span>
                                    ◷
                                </span>

                            </div>

                            <div className="admin-empty-state">

                                <div className="admin-empty-icon">
                                    ▣
                                </div>

                                <h4>
                                    No recent activity
                                </h4>

                                <p>
                                    Recent system activities will
                                    appear here.
                                </p>

                            </div>

                        </section>

                    </div>

                </section>
            );
        }

        // =====================================================
        // PASSENGERS
        // =====================================================

        if (
            activePage ===
            "passengers"
        ) {
            return (
                <section className="admin-content">

                    <div className="admin-card">

                        <div className="admin-card-header">

                            <div>
                                <h3>
                                    Passengers
                                </h3>

                                <p>
                                    Manage registered BookRide passengers
                                </p>
                            </div>

                            <span>
                                ◯
                            </span>

                        </div>

                        {passengersLoading && (
                            <div className="admin-empty-state">

                                <div className="admin-empty-icon">
                                    ◷
                                </div>

                                <h4>
                                    Loading passengers...
                                </h4>

                                <p>
                                    Please wait while passenger data is loaded.
                                </p>

                            </div>
                        )}

                        {!passengersLoading &&
                            passengersError && (
                                <div className="admin-empty-state">

                                    <div className="admin-empty-icon">
                                        !
                                    </div>

                                    <h4>
                                        {passengersError}
                                    </h4>

                                    <p>
                                        Please make sure the BookRide backend
                                        is running.
                                    </p>

                                </div>
                            )}

                        {!passengersLoading &&
                            !passengersError &&
                            passengers.length === 0 && (
                                <div className="admin-empty-state">

                                    <div className="admin-empty-icon">
                                        ◯
                                    </div>

                                    <h4>
                                        No passengers found
                                    </h4>

                                    <p>
                                        Registered passengers will appear here.
                                    </p>

                                </div>
                            )}

                        {!passengersLoading &&
                            !passengersError &&
                            passengers.length > 0 && (

                                <div className="admin-table-container">

                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Phone</th>
                                                <th>Status</th>
                                                <th>Registered</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {passengers.map(
                                                (passenger) => (
                                                    <tr key={passenger.id}>

                                                        <td>
                                                            {passenger.id}
                                                        </td>

                                                        <td>
                                                            <strong>
                                                                {passenger.first_name}{" "}
                                                                {passenger.last_name}
                                                            </strong>
                                                        </td>

                                                        <td>
                                                            {passenger.email}
                                                        </td>

                                                        <td>
                                                            {passenger.phone ||
                                                                "Not provided"}
                                                        </td>

                                                        <td>
                                                            <span
                                                                className={`admin-status ${
                                                                    passenger.status ===
                                                                    "active"
                                                                        ? "active"
                                                                        : "inactive"
                                                                }`}
                                                            >
                                                                {passenger.status}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            {passenger.created_at
                                                                ? new Date(
                                                                      passenger.created_at
                                                                  ).toLocaleDateString()
                                                                : "-"}
                                                        </td>

                                                    </tr>
                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>
                            )}

                    </div>

                </section>
            );
        }

        // =====================================================
        // VEHICLES
        // =====================================================

        if (
            activePage ===
            "vehicles"
        ) {
            return (
                <section className="admin-content">

                    <div className="admin-card">

                        <div className="admin-card-header">

                            <div>
                                <h3>
                                    Vehicles
                                </h3>

                                <p>
                                    Manage BookRide vehicles
                                </p>
                            </div>

                            <div className="vehicle-header-actions">

                                <button
                                    className="vehicle-add-button"
                                    onClick={
                                        openAddVehicleForm
                                    }
                                >
                                    + Add Vehicle
                                </button>

                            </div>

                        </div>

                        {showVehicleForm && (
                            <div className="vehicle-form-container">

                                <div className="vehicle-form-header">

                                    <div>
                                        <h3>
                                            {editingVehicle
                                                ? "Edit Vehicle"
                                                : "Add New Vehicle"}
                                        </h3>

                                        <p>
                                            {editingVehicle
                                                ? "Update vehicle information"
                                                : "Enter the vehicle information below"}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="vehicle-close-button"
                                        onClick={
                                            closeVehicleForm
                                        }
                                    >
                                        ×
                                    </button>

                                </div>

                                {vehicleMessage && (
                                    <div
                                        className={`vehicle-message ${
                                            vehicleMessageType ===
                                            "success"
                                                ? "success"
                                                : "error"
                                        }`}
                                    >
                                        {vehicleMessage}
                                    </div>
                                )}

                                <form
                                    onSubmit={
                                        handleVehicleSubmit
                                    }
                                    className="vehicle-form"
                                >

                                    <div className="vehicle-form-grid">

                                        <div className="vehicle-form-group">

                                            <label>
                                                Vehicle Number
                                            </label>

                                            <input
                                                type="text"
                                                name="vehicle_number"
                                                value={
                                                    vehicleForm.vehicle_number
                                                }
                                                onChange={
                                                    handleVehicleInputChange
                                                }
                                                placeholder="e.g. RAB 456B"
                                                required
                                            />

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Vehicle Type
                                            </label>

                                            <select
                                                name="vehicle_type"
                                                value={
                                                    vehicleForm.vehicle_type
                                                }
                                                onChange={
                                                    handleVehicleInputChange
                                                }
                                                required
                                            >

                                                <option value="">
                                                    Select vehicle type
                                                </option>

                                                <option value="Bus">
                                                    Bus
                                                </option>

                                                <option value="Minibus">
                                                    Minibus
                                                </option>

                                                <option value="Van">
                                                    Van
                                                </option>

                                            </select>

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Capacity
                                            </label>

                                            <input
                                                type="number"
                                                name="capacity"
                                                value={
                                                    vehicleForm.capacity
                                                }
                                                onChange={
                                                    handleVehicleInputChange
                                                }
                                                placeholder="e.g. 30"
                                                min="1"
                                                required
                                            />

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Status
                                            </label>

                                            <select
                                                name="status"
                                                value={
                                                    vehicleForm.status
                                                }
                                                onChange={
                                                    handleVehicleInputChange
                                                }
                                            >

                                                <option value="active">
                                                    Active
                                                </option>

                                                <option value="inactive">
                                                    Inactive
                                                </option>

                                            </select>

                                        </div>

                                    </div>

                                    <div className="vehicle-form-actions">

                                        <button
                                            type="button"
                                            className="vehicle-cancel-button"
                                            onClick={
                                                closeVehicleForm
                                            }
                                            disabled={
                                                vehicleFormLoading
                                            }
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="vehicle-save-button"
                                            disabled={
                                                vehicleFormLoading
                                            }
                                        >
                                            {vehicleFormLoading
                                                ? "Saving..."
                                                : editingVehicle
                                                    ? "Update Vehicle"
                                                    : "Add Vehicle"}
                                        </button>

                                    </div>

                                </form>

                            </div>
                        )}

                        {vehiclesLoading && (
                            <div className="admin-empty-state">

                                <div className="admin-empty-icon">
                                    ◷
                                </div>

                                <h4>
                                    Loading vehicles...
                                </h4>

                                <p>
                                    Please wait while vehicle data is loaded.
                                </p>

                            </div>
                        )}

                        {!vehiclesLoading &&
                            vehiclesError && (
                                <div className="admin-empty-state">

                                    <div className="admin-empty-icon">
                                        !
                                    </div>

                                    <h4>
                                        {vehiclesError}
                                    </h4>

                                    <p>
                                        Please make sure the BookRide backend
                                        is running.
                                    </p>

                                </div>
                            )}

                        {!vehiclesLoading &&
                            !vehiclesError &&
                            vehicles.length === 0 && (
                                <div className="admin-empty-state">

                                    <div className="admin-empty-icon">
                                        ▣
                                    </div>

                                    <h4>
                                        No vehicles found
                                    </h4>

                                    <p>
                                        Registered vehicles will appear here.
                                    </p>

                                </div>
                            )}

                        {!vehiclesLoading &&
                            !vehiclesError &&
                            vehicles.length > 0 && (

                                <div className="admin-table-container">

                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Vehicle Number</th>
                                                <th>Type</th>
                                                <th>Capacity</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {vehicles.map(
                                                (vehicle) => (
                                                    <tr key={vehicle.id}>

                                                        <td>
                                                            {vehicle.id}
                                                        </td>

                                                        <td>
                                                            <strong>
                                                                {vehicle.vehicle_number}
                                                            </strong>
                                                        </td>

                                                        <td>
                                                            {vehicle.vehicle_type}
                                                        </td>

                                                        <td>
                                                            {vehicle.capacity} seats
                                                        </td>

                                                        <td>
                                                            <span
                                                                className={`admin-status ${
                                                                    vehicle.status ===
                                                                    "active"
                                                                        ? "active"
                                                                        : "inactive"
                                                                }`}
                                                            >
                                                                {vehicle.status}
                                                            </span>
                                                        </td>

                                                        <td>

                                                            <div className="vehicle-action-buttons">

                                                                <button
                                                                    className="vehicle-edit-button"
                                                                    onClick={() =>
                                                                        openEditVehicleForm(
                                                                            vehicle
                                                                        )
                                                                    }
                                                                >
                                                                    Edit
                                                                </button>

                                                                <button
                                                                    className={`vehicle-status-button ${
                                                                        vehicle.status ===
                                                                        "active"
                                                                            ? "deactivate"
                                                                            : "activate"
                                                                    }`}
                                                                    onClick={() =>
                                                                        handleVehicleStatusChange(
                                                                            vehicle
                                                                        )
                                                                    }
                                                                >
                                                                    {vehicle.status ===
                                                                    "active"
                                                                        ? "Deactivate"
                                                                        : "Activate"}
                                                                </button>

                                                                <button
                                                                    className="vehicle-delete-button"
                                                                    onClick={() =>
                                                                        handleDeleteVehicle(
                                                                            vehicle
                                                                        )
                                                                    }
                                                                >
                                                                    Delete
                                                                </button>

                                                            </div>

                                                        </td>

                                                    </tr>
                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>
                            )}

                    </div>

                </section>
            );
        }

        // =====================================================
        // TRIPS
        // =====================================================

        if (
            activePage ===
            "trips"
        ) {
            return (
                <section className="admin-content">

                    <div className="admin-card">

                        <div className="admin-card-header">

                            <div>
                                <h3>
                                    Trips
                                </h3>

                                <p>
                                    Manage BookRide transport trips
                                </p>
                            </div>

                            <div className="vehicle-header-actions">

                                <button
                                    className="vehicle-add-button"
                                    onClick={
                                        openAddTripForm
                                    }
                                >
                                    + Add Trip
                                </button>

                            </div>

                        </div>

                        {showTripForm && (
                            <div className="vehicle-form-container">

                                <div className="vehicle-form-header">

                                    <div>
                                        <h3>
                                            {editingTrip
                                                ? "Edit Trip"
                                                : "Add New Trip"}
                                        </h3>

                                        <p>
                                            {editingTrip
                                                ? "Update trip information"
                                                : "Enter the trip information below"}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="vehicle-close-button"
                                        onClick={
                                            closeTripForm
                                        }
                                    >
                                        ×
                                    </button>

                                </div>

                                {tripMessage && (
                                    <div
                                        className={`vehicle-message ${
                                            tripMessageType ===
                                            "success"
                                                ? "success"
                                                : "error"
                                        }`}
                                    >
                                        {tripMessage}
                                    </div>
                                )}

                                <form
                                    onSubmit={
                                        handleTripSubmit
                                    }
                                    className="vehicle-form"
                                >

                                    <div className="vehicle-form-grid">

                                        <div className="vehicle-form-group">

                                            <label>
                                                Vehicle
                                            </label>

                                            <select
                                                name="vehicle_id"
                                                value={
                                                    tripForm.vehicle_id
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                required
                                            >

                                                <option value="">
                                                    {vehiclesLoading
                                                        ? "Loading vehicles..."
                                                        : "Select vehicle"}
                                                </option>

                                                {vehicles
                                                    .filter(
                                                        (vehicle) =>
                                                            vehicle.status ===
                                                                "active" ||
                                                            Number(
                                                                vehicle.id
                                                            ) ===
                                                                Number(
                                                                    tripForm.vehicle_id
                                                                )
                                                    )
                                                    .map(
                                                        (vehicle) => (
                                                            <option
                                                                key={
                                                                    vehicle.id
                                                                }
                                                                value={
                                                                    vehicle.id
                                                                }
                                                            >
                                                                {
                                                                    vehicle.vehicle_number
                                                                }{" "}
                                                                -{" "}
                                                                {
                                                                    vehicle.vehicle_type
                                                                }{" "}
                                                                (
                                                                {
                                                                    vehicle.capacity
                                                                }{" "}
                                                                seats)
                                                            </option>
                                                        )
                                                    )}

                                            </select>

                                            {tripForm.vehicle_id && (
                                                <small
                                                    style={{
                                                        display:
                                                            "block",
                                                        marginTop:
                                                            "6px",
                                                        color:
                                                            "#16803c"
                                                    }}
                                                >
                                                    Seats for this trip are
                                                    generated according to the
                                                    selected vehicle capacity.
                                                </small>
                                            )}

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Origin Province
                                            </label>

                                            <select
                                                name="origin_province_id"
                                                value={
                                                    tripForm.origin_province_id
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                required
                                            >

                                                <option value="">
                                                    {provincesLoading
                                                        ? "Loading provinces..."
                                                        : "Select origin province"}
                                                </option>

                                                {provinces.map(
                                                    (province) => (
                                                        <option
                                                            key={
                                                                province.id
                                                            }
                                                            value={
                                                                province.id
                                                            }
                                                        >
                                                            {
                                                                province.name
                                                            }
                                                        </option>
                                                    )
                                                )}

                                            </select>

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Origin District
                                            </label>

                                            <select
                                                name="origin_district_id"
                                                value={
                                                    tripForm.origin_district_id
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                required
                                                disabled={
                                                    !tripForm.origin_province_id ||
                                                    originDistrictsLoading
                                                }
                                            >

                                                <option value="">
                                                    {originDistrictsLoading
                                                        ? "Loading districts..."
                                                        : !tripForm.origin_province_id
                                                            ? "Select province first"
                                                            : "Select origin district"}
                                                </option>

                                                {originDistricts.map(
                                                    (district) => (
                                                        <option
                                                            key={
                                                                district.id
                                                            }
                                                            value={
                                                                district.id
                                                            }
                                                        >
                                                            {
                                                                district.name
                                                            }
                                                        </option>
                                                    )
                                                )}

                                            </select>

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Destination Province
                                            </label>

                                            <select
                                                name="destination_province_id"
                                                value={
                                                    tripForm.destination_province_id
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                required
                                            >

                                                <option value="">
                                                    {provincesLoading
                                                        ? "Loading provinces..."
                                                        : "Select destination province"}
                                                </option>

                                                {provinces.map(
                                                    (province) => (
                                                        <option
                                                            key={
                                                                province.id
                                                            }
                                                            value={
                                                                province.id
                                                            }
                                                        >
                                                            {
                                                                province.name
                                                            }
                                                        </option>
                                                    )
                                                )}

                                            </select>

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Destination District
                                            </label>

                                            <select
                                                name="destination_district_id"
                                                value={
                                                    tripForm.destination_district_id
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                required
                                                disabled={
                                                    !tripForm.destination_province_id ||
                                                    destinationDistrictsLoading
                                                }
                                            >

                                                <option value="">
                                                    {destinationDistrictsLoading
                                                        ? "Loading districts..."
                                                        : !tripForm.destination_province_id
                                                            ? "Select province first"
                                                            : "Select destination district"}
                                                </option>

                                                {destinationDistricts.map(
                                                    (district) => (
                                                        <option
                                                            key={
                                                                district.id
                                                            }
                                                            value={
                                                                district.id
                                                            }
                                                        >
                                                            {
                                                                district.name
                                                            }
                                                        </option>
                                                    )
                                                )}

                                            </select>

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Travel Date
                                            </label>

                                            <input
                                                type="date"
                                                name="travel_date"
                                                value={
                                                    tripForm.travel_date
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                required
                                            />

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Departure Time
                                            </label>

                                            <input
                                                type="time"
                                                name="departure_time"
                                                value={
                                                    tripForm.departure_time
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                required
                                            />

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Arrival Time
                                            </label>

                                            <input
                                                type="time"
                                                name="arrival_time"
                                                value={
                                                    tripForm.arrival_time
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                required
                                            />

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Price (RWF)
                                            </label>

                                            <input
                                                type="number"
                                                name="price"
                                                value={
                                                    tripForm.price
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                                placeholder="e.g. 6000"
                                                min="1"
                                                required
                                            />

                                        </div>

                                        <div className="vehicle-form-group">

                                            <label>
                                                Status
                                            </label>

                                            <select
                                                name="status"
                                                value={
                                                    tripForm.status
                                                }
                                                onChange={
                                                    handleTripInputChange
                                                }
                                            >

                                                <option value="scheduled">
                                                    Scheduled
                                                </option>

                                                <option value="cancelled">
                                                    Cancelled
                                                </option>

                                                <option value="completed">
                                                    Completed
                                                </option>

                                            </select>

                                        </div>

                                    </div>

                                    <div className="vehicle-form-actions">

                                        <button
                                            type="button"
                                            className="vehicle-cancel-button"
                                            onClick={
                                                closeTripForm
                                            }
                                            disabled={
                                                tripFormLoading
                                            }
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="vehicle-save-button"
                                            disabled={
                                                tripFormLoading
                                            }
                                        >
                                            {tripFormLoading
                                                ? "Saving..."
                                                : editingTrip
                                                    ? "Update Trip"
                                                    : "Add Trip"}
                                        </button>

                                    </div>

                                </form>

                            </div>
                        )}

                        {tripsLoading && (
                            <div className="admin-empty-state">

                                <div className="admin-empty-icon">
                                    ◷
                                </div>

                                <h4>
                                    Loading trips...
                                </h4>

                                <p>
                                    Please wait while trip data is loaded.
                                </p>

                            </div>
                        )}

                        {!tripsLoading &&
                            tripsError && (
                                <div className="admin-empty-state">

                                    <div className="admin-empty-icon">
                                        !
                                    </div>

                                    <h4>
                                        {tripsError}
                                    </h4>

                                    <p>
                                        Please make sure the BookRide backend
                                        is running.
                                    </p>

                                </div>
                            )}

                        {!tripsLoading &&
                            !tripsError &&
                            trips.length === 0 && (
                                <div className="admin-empty-state">

                                    <div className="admin-empty-icon">
                                        ▤
                                    </div>

                                    <h4>
                                        No trips found
                                    </h4>

                                    <p>
                                        Add a trip to make it available in the
                                        Trips section.
                                    </p>

                                </div>
                            )}

                        {!tripsLoading &&
                            !tripsError &&
                            trips.length > 0 && (

                                <div className="admin-table-container">

                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Vehicle</th>
                                                <th>Route</th>
                                                <th>Date</th>
                                                <th>Departure</th>
                                                <th>Arrival</th>
                                                <th>Price</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {trips.map(
                                                (trip) => (
                                                    <tr key={trip.id}>

                                                        <td>
                                                            {trip.id}
                                                        </td>

                                                        <td>
                                                            <strong>
                                                                {
                                                                    trip.vehicle_number
                                                                }
                                                            </strong>

                                                            <br />

                                                            <small>
                                                                {
                                                                    trip.vehicle_type
                                                                }{" "}
                                                                -{" "}
                                                                {
                                                                    trip.capacity
                                                                }{" "}
                                                                seats
                                                            </small>
                                                        </td>

                                                        <td>
                                                            {
                                                                trip.origin
                                                            }{" "}
                                                            →{" "}
                                                            {
                                                                trip.destination
                                                            }
                                                        </td>

                                                        <td>
                                                            {trip.travel_date
                                                                ? new Date(
                                                                      trip.travel_date
                                                                  ).toLocaleDateString()
                                                                : "-"}
                                                        </td>

                                                        <td>
                                                            {
                                                                trip.departure_time
                                                                    ? String(
                                                                          trip.departure_time
                                                                      ).slice(
                                                                          0,
                                                                          5
                                                                      )
                                                                    : "-"
                                                            }
                                                        </td>

                                                        <td>
                                                            {
                                                                trip.arrival_time
                                                                    ? String(
                                                                          trip.arrival_time
                                                                      ).slice(
                                                                          0,
                                                                          5
                                                                      )
                                                                    : "-"
                                                            }
                                                        </td>

                                                        <td>
                                                            {Number(
                                                                trip.price ||
                                                                    0
                                                            ).toLocaleString()}{" "}
                                                            RWF
                                                        </td>

                                                        <td>
                                                            <span
                                                                className={`admin-status ${
                                                                    trip.status ===
                                                                    "scheduled"
                                                                        ? "active"
                                                                        : "inactive"
                                                                }`}
                                                            >
                                                                {
                                                                    trip.status
                                                                }
                                                            </span>
                                                        </td>

                                                        <td>

                                                            <div className="vehicle-action-buttons">

                                                                <button
                                                                    className="vehicle-edit-button"
                                                                    onClick={() =>
                                                                        openManageSeats(
                                                                            trip
                                                                        )
                                                                    }
                                                                >
                                                                    Manage Seats
                                                                </button>

                                                                <button
                                                                    className="vehicle-edit-button"
                                                                    onClick={() =>
                                                                        openEditTripForm(
                                                                            trip
                                                                        )
                                                                    }
                                                                >
                                                                    Edit
                                                                </button>

                                                                <button
                                                                    className="vehicle-delete-button"
                                                                    onClick={() =>
                                                                        handleDeleteTrip(
                                                                            trip
                                                                        )
                                                                    }
                                                                >
                                                                    Delete
                                                                </button>

                                                            </div>

                                                        </td>

                                                    </tr>
                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>
                            )}

                    </div>

                </section>
            );
        }

        // =====================================================
        // BOOKINGS
        // =====================================================

        if (
            activePage ===
            "bookings"
        ) {
            return (
                <section className="admin-content">

                    <div className="admin-card">

                        <div className="admin-card-header">

                            <div>
                                <h3>
                                    Bookings
                                </h3>

                                <p>
                                    Manage passenger bookings
                                </p>
                            </div>

                            <div className="vehicle-header-actions">

                                <button
                                    type="button"
                                    className="vehicle-add-button"
                                    onClick={
                                        fetchBookings
                                    }
                                    disabled={
                                        bookingsLoading
                                    }
                                >
                                    {bookingsLoading
                                        ? "Refreshing..."
                                        : "Refresh Bookings"}
                                </button>

                            </div>

                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "2fr 1fr 1fr",
                                gap: "12px",
                                marginBottom: "20px"
                            }}
                        >

                            <input
                                type="text"
                                value={
                                    bookingSearch
                                }
                                onChange={(event) =>
                                    setBookingSearch(
                                        event.target.value
                                    )
                                }
                                placeholder="Search booking, passenger, route, vehicle or seat..."
                                style={{
                                    width:
                                        "100%",
                                    padding:
                                        "12px",
                                    border:
                                        "1px solid #ddd",
                                    borderRadius:
                                        "6px"
                                }}
                            />

                            <select
                                value={
                                    bookingStatusFilter
                                }
                                onChange={(event) =>
                                    setBookingStatusFilter(
                                        event.target.value
                                    )
                                }
                                style={{
                                    width:
                                        "100%",
                                    padding:
                                        "12px",
                                    border:
                                        "1px solid #ddd",
                                    borderRadius:
                                        "6px"
                                }}
                            >

                                <option value="all">
                                    All Booking Statuses
                                </option>

                                <option value="pending">
                                    Pending
                                </option>

                                <option value="confirmed">
                                    Confirmed
                                </option>

                                <option value="cancelled">
                                    Cancelled
                                </option>

                                <option value="completed">
                                    Completed
                                </option>

                            </select>

                            <select
                                value={
                                    paymentStatusFilter
                                }
                                onChange={(event) =>
                                    setPaymentStatusFilter(
                                        event.target.value
                                    )
                                }
                                style={{
                                    width:
                                        "100%",
                                    padding:
                                        "12px",
                                    border:
                                        "1px solid #ddd",
                                    borderRadius:
                                        "6px"
                                }}
                            >

                                <option value="all">
                                    All Payment Statuses
                                </option>

                                <option value="successful">
                                    Successful
                                </option>

                                <option value="pending">
                                    Pending
                                </option>

                                <option value="failed">
                                    Failed
                                </option>

                                <option value="cancelled">
                                    Cancelled
                                </option>

                            </select>

                        </div>

                        {bookingsError && (
                            <div className="vehicle-message error">
                                {bookingsError}
                            </div>
                        )}

                        {bookingsLoading ? (
                            <div className="admin-empty-state">

                                <div className="admin-empty-icon">
                                    ◷
                                </div>

                                <h4>
                                    Loading bookings...
                                </h4>

                                <p>
                                    Please wait while booking data is loaded.
                                </p>

                            </div>
                        ) : !bookingsError &&
                          filteredBookings.length ===
                              0 ? (
                            <div className="admin-empty-state">

                                <div className="admin-empty-icon">
                                    ☷
                                </div>

                                <h4>
                                    No bookings found
                                </h4>

                                <p>
                                    Passenger bookings will appear here.
                                </p>

                            </div>
                        ) : (
                            <div className="admin-table-container">

                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Booking</th>
                                            <th>Passenger</th>
                                            <th>Route</th>
                                            <th>Vehicle</th>
                                            <th>Seat</th>
                                            <th>Amount</th>
                                            <th>Payment</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {filteredBookings.map(
                                            (booking) => (
                                                <tr
                                                    key={
                                                        booking.id
                                                    }
                                                >

                                                    <td>
                                                        {
                                                            booking.id
                                                        }
                                                    </td>

                                                    <td>
                                                        <strong>
                                                            {
                                                                booking.booking_reference ||
                                                                `#${booking.id}`
                                                            }
                                                        </strong>
                                                    </td>

                                                    <td>
                                                        <strong>
                                                            {
                                                                booking.passenger_name ||
                                                                "-"
                                                            }
                                                        </strong>

                                                        <br />

                                                        <small>
                                                            {
                                                                booking.passenger_email ||
                                                                "-"
                                                            }
                                                        </small>
                                                    </td>

                                                    <td>
                                                        {
                                                            booking.origin ||
                                                            "-"
                                                        }{" "}
                                                        →{" "}
                                                        {
                                                            booking.destination ||
                                                            "-"
                                                        }
                                                    </td>

                                                    <td>
                                                        {
                                                            booking.vehicle_number ||
                                                            "-"
                                                        }
                                                    </td>

                                                    <td>
                                                        {
                                                            booking.seat_number ||
                                                            "-"
                                                        }
                                                    </td>

                                                    <td>
                                                        {Number(
                                                            booking.amount ||
                                                                0
                                                        ).toLocaleString()}{" "}
                                                        RWF
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`admin-status ${
                                                                String(
                                                                    booking.payment_status ||
                                                                        ""
                                                                ).toLowerCase() ===
                                                                "successful"
                                                                    ? "active"
                                                                    : "inactive"
                                                            }`}
                                                        >
                                                            {
                                                                booking.payment_status ||
                                                                "-"
                                                            }
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`admin-status ${
                                                                booking.booking_status ===
                                                                    "confirmed" ||
                                                                booking.booking_status ===
                                                                    "completed"
                                                                    ? "active"
                                                                    : "inactive"
                                                            }`}
                                                        >
                                                            {
                                                                booking.booking_status ||
                                                                "-"
                                                            }
                                                        </span>
                                                    </td>

                                                    <td>

                                                        <div className="vehicle-action-buttons">

                                                            <button
                                                                type="button"
                                                                className="vehicle-edit-button"
                                                                onClick={() =>
                                                                    openBookingDetails(
                                                                        booking
                                                                    )
                                                                }
                                                            >
                                                                View
                                                            </button>

                                                            {booking.booking_status !==
                                                                "confirmed" &&
                                                                booking.booking_status !==
                                                                    "completed" && (
                                                                    <button
                                                                        type="button"
                                                                        className="vehicle-edit-button"
                                                                        onClick={() =>
                                                                            updateBookingStatus(
                                                                                booking,
                                                                                "confirmed"
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            bookingStatusLoading
                                                                        }
                                                                    >
                                                                        Confirm
                                                                    </button>
                                                                )}

                                                            {booking.booking_status !==
                                                                "cancelled" &&
                                                                booking.booking_status !==
                                                                    "completed" && (
                                                                    <button
                                                                        type="button"
                                                                        className="vehicle-delete-button"
                                                                        onClick={() =>
                                                                            updateBookingStatus(
                                                                                booking,
                                                                                "cancelled"
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            bookingStatusLoading
                                                                        }
                                                                    >
                                                                        Cancel
                                                                    </button>
                                                                )}

                                                            {booking.booking_status ===
                                                                "confirmed" && (
                                                                <button
                                                                    type="button"
                                                                    className="vehicle-status-button activate"
                                                                    onClick={() =>
                                                                        updateBookingStatus(
                                                                            booking,
                                                                            "completed"
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        bookingStatusLoading
                                                                    }
                                                                >
                                                                    Complete
                                                                </button>
                                                            )}

                                                        </div>

                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </div>

                </section>
            );
        }

        // =====================================================
        // PAYMENTS
        // ONLY PAYMENT PAGE FUNCTIONALITY
        // =====================================================

        if (
            activePage ===
            "payments"
        ) {
            return (
                <section className="admin-content">

                    <div className="admin-card">

                        <div className="admin-card-header">

                            <div>
                                <h3>
                                    Payments
                                </h3>

                                <p>
                                    Manage passenger payments
                                </p>
                            </div>

                            <div className="vehicle-header-actions">

                                <button
                                    type="button"
                                    className="vehicle-add-button"
                                    onClick={
                                        fetchPayments
                                    }
                                    disabled={
                                        paymentsLoading
                                    }
                                >
                                    {paymentsLoading
                                        ? "Refreshing..."
                                        : "Refresh Payments"}
                                </button>

                            </div>

                        </div>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "2fr 1fr 1fr",
                                gap: "12px",
                                marginBottom: "20px"
                            }}
                        >

                            <input
                                type="text"
                                value={
                                    paymentSearch
                                }
                                onChange={(event) =>
                                    setPaymentSearch(
                                        event.target.value
                                    )
                                }
                                placeholder="Search payment, booking, passenger or transaction reference..."
                                style={{
                                    width:
                                        "100%",
                                    padding:
                                        "12px",
                                    border:
                                        "1px solid #ddd",
                                    borderRadius:
                                        "6px"
                                }}
                            />

                            <select
                                value={
                                    paymentsStatusFilter
                                }
                                onChange={(event) =>
                                    setPaymentsStatusFilter(
                                        event.target.value
                                    )
                                }
                                style={{
                                    width:
                                        "100%",
                                    padding:
                                        "12px",
                                    border:
                                        "1px solid #ddd",
                                    borderRadius:
                                        "6px"
                                }}
                            >

                                <option value="all">
                                    All Payment Statuses
                                </option>

                                <option value="successful">
                                    Successful
                                </option>

                                <option value="pending">
                                    Pending
                                </option>

                                <option value="failed">
                                    Failed
                                </option>

                                <option value="refunded">
                                    Refunded
                                </option>

                            </select>

                            <select
                                value={
                                    paymentMethodFilter
                                }
                                onChange={(event) =>
                                    setPaymentMethodFilter(
                                        event.target.value
                                    )
                                }
                                style={{
                                    width:
                                        "100%",
                                    padding:
                                        "12px",
                                    border:
                                        "1px solid #ddd",
                                    borderRadius:
                                        "6px"
                                }}
                            >

                                <option value="all">
                                    All Payment Methods
                                </option>

                                <option value="mobile_money">
                                    Mobile Money
                                </option>

                                <option value="card">
                                    Card
                                </option>

                                <option value="bank_account">
                                    Bank Account
                                </option>

                            </select>

                        </div>

                        {paymentsError && (
                            <div className="vehicle-message error">
                                {paymentsError}
                            </div>
                        )}

                        {paymentsLoading ? (
                            <div className="admin-empty-state">

                                <div className="admin-empty-icon">
                                    ◷
                                </div>

                                <h4>
                                    Loading payments...
                                </h4>

                                <p>
                                    Please wait while payment data is loaded.
                                </p>

                            </div>
                        ) : !paymentsError &&
                          filteredPayments.length ===
                              0 ? (
                            <div className="admin-empty-state">

                                <div className="admin-empty-icon">
                                    ◇
                                </div>

                                <h4>
                                    No payments found
                                </h4>

                                <p>
                                    Passenger payments will appear here.
                                </p>

                            </div>
                        ) : (
                            <div className="admin-table-container">

                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Booking</th>
                                            <th>Passenger</th>
                                            <th>Amount</th>
                                            <th>Method</th>
                                            <th>Status</th>
                                            <th>Transaction Reference</th>
                                            <th>Paid At</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {filteredPayments.map(
                                            (payment) => (
                                                <tr
                                                    key={
                                                        payment.id
                                                    }
                                                >

                                                    <td>
                                                        {payment.id}
                                                    </td>

                                                    <td>
                                                        <strong>
                                                            {payment.booking_reference ||
                                                                `#${payment.booking_id ||
                                                                    payment.id}`}
                                                        </strong>
                                                    </td>

                                                    <td>
                                                        <strong>
                                                            {payment.passenger_name ||
                                                                "-"}
                                                        </strong>

                                                        <br />

                                                        <small>
                                                            {payment.passenger_email ||
                                                                "-"}
                                                        </small>
                                                    </td>

                                                    <td>
                                                        {Number(
                                                            payment.amount ||
                                                                0
                                                        ).toLocaleString()}{" "}
                                                        RWF
                                                    </td>

                                                    <td>
                                                        {String(
                                                            payment.payment_method ||
                                                                "-"
                                                        )
                                                            .replace(
                                                                "_",
                                                                " "
                                                            )
                                                            .replace(
                                                                /\b\w/g,
                                                                (letter) =>
                                                                    letter.toUpperCase()
                                                            )}
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`admin-status ${
                                                                String(
                                                                    payment.payment_status ||
                                                                        ""
                                                                ).toLowerCase() ===
                                                                "successful"
                                                                    ? "active"
                                                                    : "inactive"
                                                            }`}
                                                        >
                                                            {payment.payment_status ||
                                                                "-"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        {payment.transaction_reference ||
                                                            "-"}
                                                    </td>

                                                    <td>
                                                        {payment.paid_at
                                                            ? new Date(
                                                                  payment.paid_at
                                                              ).toLocaleString()
                                                            : payment.created_at
                                                                ? new Date(
                                                                      payment.created_at
                                                                  ).toLocaleString()
                                                                : "-"}
                                                    </td>

                                                    <td>

                                                        <div className="vehicle-action-buttons">

                                                            <button
                                                                type="button"
                                                                className="vehicle-edit-button"
                                                                onClick={() =>
                                                                    openPaymentDetails(
                                                                        payment
                                                                    )
                                                                }
                                                            >
                                                                View
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </div>

                </section>
            );
        }



        // =====================================================
// MANAGE DIGITAL TICKETS
// =====================================================

if (
    activePage ===
    "tickets"
) {
    return (
        <section className="admin-content">

            <div className="admin-card">

                <div className="admin-card-header">

                    <div>
                        <h3>
                            Manage Digital Tickets
                        </h3>

                        <p>
                            View and manage passenger digital tickets
                        </p>
                    </div>

                    <div className="vehicle-header-actions">

                        <button
                            type="button"
                            className="vehicle-add-button"
                            onClick={
                                fetchTickets
                            }
                            disabled={
                                ticketsLoading
                            }
                        >
                            {ticketsLoading
                                ? "Refreshing..."
                                : "Refresh Tickets"}
                        </button>

                    </div>

                </div>


                {/* SEARCH AND FILTER */}

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "2fr 1fr",
                        gap: "12px",
                        marginBottom: "20px"
                    }}
                >

                    <input
                        type="text"
                        value={
                            ticketSearch
                        }
                        onChange={(event) =>
                            setTicketSearch(
                                event.target.value
                            )
                        }
                        placeholder="Search ticket number, booking, passenger, route..."
                    />

                    <select
                        value={
                            ticketStatusFilter
                        }
                        onChange={(event) =>
                            setTicketStatusFilter(
                                event.target.value
                            )
                        }
                    >

                        <option value="all">
                            All Ticket Statuses
                        </option>

                        <option value="active">
                            Active
                        </option>

                        <option value="used">
                            Used
                        </option>

                        <option value="cancelled">
                            Cancelled
                        </option>

                        <option value="expired">
                            Expired
                        </option>

                    </select>

                </div>


                {/* LOADING */}

                {ticketsLoading && (
                    <div className="admin-empty-state">

                        <div className="admin-empty-icon">
                            ◷
                        </div>

                        <h4>
                            Loading digital tickets...
                        </h4>

                        <p>
                            Please wait while ticket data is loaded.
                        </p>

                    </div>
                )}


                {/* ERROR */}

                {!ticketsLoading &&
                    ticketsError && (
                        <div className="admin-empty-state">

                            <div className="admin-empty-icon">
                                !
                            </div>

                            <h4>
                                {ticketsError}
                            </h4>

                            <p>
                                Please make sure the BookRide backend
                                is running.
                            </p>

                        </div>
                    )}


                {/* NO TICKETS */}

                {!ticketsLoading &&
                    !ticketsError &&
                    filteredTickets.length === 0 && (
                        <div className="admin-empty-state">

                            <div className="admin-empty-icon">
                                ▣
                            </div>

                            <h4>
                                No digital tickets found
                            </h4>

                            <p>
                                Digital tickets generated after successful
                                payments will appear here.
                            </p>

                        </div>
                    )}


                {/* TICKETS TABLE */}

                {!ticketsLoading &&
                    !ticketsError &&
                    filteredTickets.length > 0 && (

                        <div className="admin-table-container">

                            <table className="admin-table">

                                <thead>

                                    <tr>

                                        <th>
                                            Ticket Number
                                        </th>

                                        <th>
                                            Booking
                                        </th>

                                        <th>
                                            Passenger
                                        </th>

                                        <th>
                                            Route
                                        </th>

                                        <th>
                                            Travel Date
                                        </th>

                                        <th>
                                            Seat
                                        </th>

                                        <th>
                                            Amount
                                        </th>

                                        <th>
                                            Ticket Status
                                        </th>

                                        <th>
                                            Actions
                                        </th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {filteredTickets.map(
                                        (ticket) => (
                                            <tr
                                                key={
                                                    ticket.id
                                                }
                                            >

                                                <td>

                                                    <strong>
                                                        {
                                                            ticket.ticket_number
                                                        }
                                                    </strong>

                                                </td>


                                                <td>
                                                    {
                                                        ticket.booking_reference ||
                                                        "-"
                                                    }
                                                </td>


                                                <td>

                                                    <strong>
                                                        {
                                                            ticket.passenger_name ||
                                                            `${ticket.first_name || ""} ${ticket.last_name || ""}`
                                                        }
                                                    </strong>

                                                    <br />

                                                    <small>
                                                        {
                                                            ticket.email ||
                                                            "-"
                                                        }
                                                    </small>

                                                </td>


                                                <td>

                                                    {
                                                        ticket.origin ||
                                                        "-"
                                                    }

                                                    {" → "}

                                                    {
                                                        ticket.destination ||
                                                        "-"
                                                    }

                                                </td>


                                                <td>

                                                    {ticket.travel_date
                                                        ? new Date(
                                                              ticket.travel_date
                                                          ).toLocaleDateString()
                                                        : "-"}

                                                </td>


                                                <td>

                                                    {
                                                        ticket.seat_number ||
                                                        "-"
                                                    }

                                                </td>


                                                <td>

                                                    {Number(
                                                        ticket.amount ||
                                                        0
                                                    ).toLocaleString()}

                                                    {" RWF"}

                                                </td>


                                                <td>

                                                    <span
                                                        className={`admin-status ${
                                                            ticket.ticket_status ===
                                                            "active"
                                                                ? "active"
                                                                : "inactive"
                                                        }`}
                                                    >

                                                        {
                                                            ticket.ticket_status
                                                        }

                                                    </span>

                                                </td>


                                                <td>

                                                    <button
                                                        type="button"
                                                        className="vehicle-edit-button"
                                                        onClick={() =>
                                                            openTicketDetails(
                                                                ticket
                                                            )
                                                        }
                                                    >
                                                        View Details
                                                    </button>

                                                </td>

                                            </tr>
                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>
                    )}

            </div>


            {/* TICKET DETAILS */}

            {showTicketDetails &&
                selectedTicket && (

                    <div
                        className="admin-modal-overlay"
                        onClick={
                            closeTicketDetails
                        }
                    >

                        <div
                            className="admin-modal"
                            onClick={(event) =>
                                event.stopPropagation()
                            }
                        >

                            <div className="admin-modal-header">

                                <div>

                                    <h3>
                                        Digital Ticket Details
                                    </h3>

                                    <p>
                                        {
                                            selectedTicket.ticket_number
                                        }
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="vehicle-close-button"
                                    onClick={
                                        closeTicketDetails
                                    }
                                >
                                    ×
                                </button>

                            </div>


                            <div
                                style={{
                                    display: "grid",
                                    gap: "12px"
                                }}
                            >

                                <div>
                                    <strong>
                                        Ticket Number:
                                    </strong>{" "}
                                    {
                                        selectedTicket.ticket_number ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Ticket Status:
                                    </strong>{" "}
                                    {
                                        selectedTicket.ticket_status ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Booking Reference:
                                    </strong>{" "}
                                    {
                                        selectedTicket.booking_reference ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Passenger:
                                    </strong>{" "}
                                    {
                                        selectedTicket.passenger_name ||
                                        `${selectedTicket.first_name || ""} ${selectedTicket.last_name || ""}`
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Email:
                                    </strong>{" "}
                                    {
                                        selectedTicket.email ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Phone:
                                    </strong>{" "}
                                    {
                                        selectedTicket.phone ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Route:
                                    </strong>{" "}
                                    {
                                        selectedTicket.origin ||
                                        "-"
                                    }
                                    {" → "}
                                    {
                                        selectedTicket.destination ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Travel Date:
                                    </strong>{" "}
                                    {selectedTicket.travel_date
                                        ? new Date(
                                              selectedTicket.travel_date
                                          ).toLocaleDateString()
                                        : "-"}
                                </div>

                                <div>
                                    <strong>
                                        Departure:
                                    </strong>{" "}
                                    {
                                        selectedTicket.departure_time
                                            ? String(
                                                  selectedTicket.departure_time
                                              ).slice(
                                                  0,
                                                  5
                                              )
                                            : "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Arrival:
                                    </strong>{" "}
                                    {
                                        selectedTicket.arrival_time
                                            ? String(
                                                  selectedTicket.arrival_time
                                              ).slice(
                                                  0,
                                                  5
                                              )
                                            : "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Seat:
                                    </strong>{" "}
                                    {
                                        selectedTicket.seat_number ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Amount:
                                    </strong>{" "}
                                    {Number(
                                        selectedTicket.amount ||
                                        0
                                    ).toLocaleString()}
                                    {" RWF"}
                                </div>

                                <div>
                                    <strong>
                                        Payment Status:
                                    </strong>{" "}
                                    {
                                        selectedTicket.payment_status ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Payment Method:
                                    </strong>{" "}
                                    {
                                        selectedTicket.payment_method ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Transaction Reference:
                                    </strong>{" "}
                                    {
                                        selectedTicket.transaction_reference ||
                                        "-"
                                    }
                                </div>

                                <div>
                                    <strong>
                                        Issued At:
                                    </strong>{" "}
                                    {selectedTicket.issued_at
                                        ? new Date(
                                              selectedTicket.issued_at
                                          ).toLocaleString()
                                        : "-"}
                                </div>

                            </div>


                            <div className="vehicle-form-actions">

                                <button
                                    type="button"
                                    className="vehicle-cancel-button"
                                    onClick={
                                        closeTicketDetails
                                    }
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>
                )}

        </section>
    );
}


// =====================================================
// REPORTS
// =====================================================

if (activePage === "reports") {

    return (

        <section className="admin-content">

            <div className="admin-card">

                <div className="admin-card-header">

                    <div>

                        <h3>
                            Reports
                        </h3>

                        <p>
                            Overview of BookRide system activity
                        </p>

                    </div>

                    <span>
                        ▥
                    </span>

                </div>


                {reportsLoading && !reports && (

                    <div className="admin-empty-state">

                        <div className="admin-empty-icon">
                            ◷
                        </div>

                        <h4>
                            Loading Reports...
                        </h4>

                        <p>
                            Please wait while the latest
                            report data is loaded.
                        </p>

                    </div>

                )}


                {reportsError && (

                    <div className="admin-empty-state">

                        <div className="admin-empty-icon">
                            ⚠
                        </div>

                        <h4>
                            Unable to Load Reports
                        </h4>

                        <p>
                            {reportsError}
                        </p>

                        <button
                            type="button"
                            onClick={fetchReports}
                        >
                            Try Again
                        </button>

                    </div>

                )}


                {reports && (

                    <>

                        <div className="admin-statistics-grid">

                            <div className="admin-stat-card">

                                <div className="admin-stat-icon">
                                    ◯
                                </div>

                                <div>

                                    <span>
                                        Total Passengers
                                    </span>

                                    <strong>
                                        {reports.passengers.total}
                                    </strong>

                                </div>

                            </div>


                            <div className="admin-stat-card">

                                <div className="admin-stat-icon">
                                    ▣
                                </div>

                                <div>

                                    <span>
                                        Total Vehicles
                                    </span>

                                    <strong>
                                        {reports.vehicles.total}
                                    </strong>

                                </div>

                            </div>


                            <div className="admin-stat-card">

                                <div className="admin-stat-icon">
                                    ▤
                                </div>

                                <div>

                                    <span>
                                        Total Trips
                                    </span>

                                    <strong>
                                        {reports.trips.total}
                                    </strong>

                                </div>

                            </div>


                            <div className="admin-stat-card">

                                <div className="admin-stat-icon">
                                    ☷
                                </div>

                                <div>

                                    <span>
                                        Total Bookings
                                    </span>

                                    <strong>
                                        {reports.bookings.total}
                                    </strong>

                                </div>

                            </div>

                        </div>


                        <div className="admin-dashboard-grid">

                            <section className="admin-card">

                                <div className="admin-card-header">

                                    <div>

                                        <h3>
                                            Passengers
                                        </h3>

                                        <p>
                                            Passenger account status
                                        </p>

                                    </div>

                                    <span>
                                        ◯
                                    </span>

                                </div>

                                <div className="admin-overview-list">

                                    <div>
                                        <span>Total</span>
                                        <strong>
                                            {reports.passengers.total}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Active</span>
                                        <strong>
                                            {reports.passengers.active}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Inactive</span>
                                        <strong>
                                            {reports.passengers.inactive}
                                        </strong>
                                    </div>

                                </div>

                            </section>


                            <section className="admin-card">

                                <div className="admin-card-header">

                                    <div>

                                        <h3>
                                            Vehicles
                                        </h3>

                                        <p>
                                            Vehicle status
                                        </p>

                                    </div>

                                    <span>
                                        ▣
                                    </span>

                                </div>

                                <div className="admin-overview-list">

                                    <div>
                                        <span>Total</span>
                                        <strong>
                                            {reports.vehicles.total}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Active</span>
                                        <strong>
                                            {reports.vehicles.active}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Maintenance</span>
                                        <strong>
                                            {reports.vehicles.maintenance}
                                        </strong>
                                    </div>

                                </div>

                            </section>


                            <section className="admin-card">

                                <div className="admin-card-header">

                                    <div>

                                        <h3>
                                            Trips
                                        </h3>

                                        <p>
                                            Trip status
                                        </p>

                                    </div>

                                    <span>
                                        ▤
                                    </span>

                                </div>

                                <div className="admin-overview-list">

                                    <div>
                                        <span>Total</span>
                                        <strong>
                                            {reports.trips.total}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Scheduled</span>
                                        <strong>
                                            {reports.trips.scheduled}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Completed</span>
                                        <strong>
                                            {reports.trips.completed}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Cancelled</span>
                                        <strong>
                                            {reports.trips.cancelled}
                                        </strong>
                                    </div>

                                </div>

                            </section>


                            <section className="admin-card">

                                <div className="admin-card-header">

                                    <div>

                                        <h3>
                                            Bookings
                                        </h3>

                                        <p>
                                            Booking status
                                        </p>

                                    </div>

                                    <span>
                                        ☷
                                    </span>

                                </div>

                                <div className="admin-overview-list">

                                    <div>
                                        <span>Total</span>
                                        <strong>
                                            {reports.bookings.total}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Pending</span>
                                        <strong>
                                            {reports.bookings.pending}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Confirmed</span>
                                        <strong>
                                            {reports.bookings.confirmed}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Completed</span>
                                        <strong>
                                            {reports.bookings.completed}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Cancelled</span>
                                        <strong>
                                            {reports.bookings.cancelled}
                                        </strong>
                                    </div>

                                </div>

                            </section>


                            <section className="admin-card">

                                <div className="admin-card-header">

                                    <div>

                                        <h3>
                                            Payments
                                        </h3>

                                        <p>
                                            Payment activity
                                        </p>

                                    </div>

                                    <span>
                                        ◈
                                    </span>

                                </div>

                                <div className="admin-overview-list">

                                    <div>
                                        <span>Total Payments</span>
                                        <strong>
                                            {reports.payments.total}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Successful</span>
                                        <strong>
                                            {reports.payments.successful}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Pending</span>
                                        <strong>
                                            {reports.payments.pending}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Failed</span>
                                        <strong>
                                            {reports.payments.failed}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Refunded</span>
                                        <strong>
                                            {reports.payments.refunded}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Revenue</span>
                                        <strong>
                                            {reports.payments.revenue} RWF
                                        </strong>
                                    </div>

                                </div>

                            </section>

                        </div>


                        {reportsUpdatedAt && (

                            <p>
                                Last updated:{" "}
                                {reportsUpdatedAt.toLocaleTimeString()}
                            </p>

                        )}

                    </>

                )}

            </div>

        </section>

    );
}

// =====================================================
// PROFILE
// =====================================================

if (activePage === "profile") {

    return (

        <section className="admin-content">

            <div className="admin-card">

                <div className="admin-card-header">

                    <div>

                        <h3>
                            Administrator Profile
                        </h3>

                        <p>
                            View your administrator account information
                        </p>

                    </div>

                    <span>
                        ◯
                    </span>

                </div>


                <div className="admin-profile-container">

                    <div className="admin-profile-avatar">

                        {user?.first_name
                            ?.charAt(0)
                            .toUpperCase() || "A"}

                    </div>


                    <div className="admin-profile-info">

                        <div>

                            <span>
                                First Name
                            </span>

                            <strong>
                                {user?.first_name || "Not available"}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Last Name
                            </span>

                            <strong>
                                {user?.last_name || "Not available"}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Email
                            </span>

                            <strong>
                                {user?.email || "Not available"}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Phone
                            </span>

                            <strong>
                                {user?.phone || "Not available"}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Role
                            </span>

                            <strong>
                                {user?.role || "Administrator"}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Status
                            </span>

                            <strong>
                                {user?.status || "Active"}
                            </strong>

                        </div>

                    </div>

                </div>

            </div>

        </section>

    );
}

        // =====================================================
        // OTHER PAGES
        // =====================================================

        return (
            <section className="admin-content">

                <div className="admin-card admin-placeholder">

                    <h3>

                        {activePage ===
                            "reports" &&
                            "Reports"}

                        {activePage ===
                            "profile" &&
                            "Profile"}

                    </h3>

                    <p>
                        This section will be developed in the
                        next step.
                    </p>

                </div>

            </section>
        );
    };

    // =====================================================
    // MAIN DASHBOARD
    // =====================================================

    return (
        <div className="admin-dashboard">

            {/* =====================================================
                SIDEBAR
            ===================================================== */}

            <aside className="admin-sidebar">

                <div className="admin-brand">

                    <div className="admin-brand-icon">
                        B
                    </div>

                    <div>
                        <h2>
                            BookRide
                        </h2>

                        <span>
                            Administration
                        </span>
                    </div>

                </div>

                <nav className="admin-navigation">

                    <p className="admin-navigation-title">
                        MAIN MENU
                    </p>

                    <button
                        className={`admin-navigation-item ${
                            activePage ===
                            "dashboard"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "dashboard"
                            )
                        }
                    >
                        <span>⌂</span>
                        <span>
                            Dashboard
                        </span>
                    </button>

                    <button
                        className={`admin-navigation-item ${
                            activePage ===
                            "passengers"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "passengers"
                            )
                        }
                    >
                        <span>◯</span>
                        <span>
                            Passengers
                        </span>
                    </button>

                    <button
                        className={`admin-navigation-item ${
                            activePage ===
                            "vehicles"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "vehicles"
                            )
                        }
                    >
                        <span>▣</span>
                        <span>
                            Vehicles
                        </span>
                    </button>

                    <button
                        className={`admin-navigation-item ${
                            activePage ===
                            "trips"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "trips"
                            )
                        }
                    >
                        <span>▤</span>
                        <span>
                            Trips
                        </span>
                    </button>

                    <p className="admin-navigation-title">
                        MANAGEMENT
                    </p>

                    <button
                        className={`admin-navigation-item ${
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
                        <span>☷</span>
                        <span>
                            Bookings
                        </span>
                    </button>

                    <button
                        className={`admin-navigation-item ${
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
                        <span>◇</span>
                        <span>
                            Payments
                        </span>
                    </button>

<button
    className={`admin-navigation-item ${
        activePage === "tickets" ? "active" : ""
    }`}
    onClick={() => setActivePage("tickets")}
>
    <span>▤</span>
    <span>Manage Digital Tickets</span>
</button>


                    <button
                        className={`admin-navigation-item ${
                            activePage ===
                            "reports"
                                ? "active"
                                : ""
                        }`}
                        onClick={() =>
                            setActivePage(
                                "reports"
                            )
                        }
                    >
                        <span>▥</span>
                        <span>
                            Reports
                        </span>
                    </button>

                    <p className="admin-navigation-title">
                        ACCOUNT
                    </p>

                    <button
                        className={`admin-navigation-item ${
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
                        <span>◯</span>
                        <span>
                            Profile
                        </span>
                    </button>

                </nav>

                <div className="admin-sidebar-bottom">

                    <button
                        className="admin-logout-button"
                        onClick={
                            handleLogout
                        }
                    >
                        <span>↪</span>
                        <span>
                            Logout
                        </span>
                    </button>

                </div>

            </aside>

            {/* =====================================================
                MAIN
            ===================================================== */}

            <main className="admin-main">

                <header className="admin-topbar">

                    <div className="admin-mobile-brand">

                        <div className="admin-brand-icon">
                            B
                        </div>

                        <strong>
                            BookRide
                        </strong>

                    </div>

                    <div className="admin-topbar-left">

                        <h1>
                            Admin Dashboard
                        </h1>

                        <p>
                            Manage the BookRide transport system
                        </p>

                    </div>

                    <div className="admin-topbar-right">

                        <button className="admin-notification-button">
                            ♧
                        </button>

                        <div className="admin-user-profile">

                            <div className="admin-user-avatar">
                                {user?.first_name
                                    ?.charAt(0)
                                    .toUpperCase() ||
                                    "A"}
                            </div>

                            <div className="admin-user-details">

                                <strong>
                                    {adminName}
                                </strong>

                                <span>
                                    Administrator
                                </span>

                            </div>

                        </div>

                    </div>

                </header>

                {renderPage()}

            </main>

            {/* =====================================================
                MANAGE SEATS MODAL
            ===================================================== */}

            {showSeatModal &&
                selectedTrip && (
                    <div
                        style={{
                            position:
                                "fixed",
                            inset: 0,
                            background:
                                "rgba(0, 0, 0, 0.55)",
                            display:
                                "flex",
                            alignItems:
                                "center",
                            justifyContent:
                                "center",
                            zIndex: 9999,
                            padding:
                                "20px"
                        }}
                        onClick={
                            closeSeatModal
                        }
                    >

                        <div
                            className="admin-card"
                            style={{
                                width:
                                    "100%",
                                maxWidth:
                                    "900px",
                                maxHeight:
                                    "90vh",
                                overflowY:
                                    "auto",
                                position:
                                    "relative"
                            }}
                            onClick={(
                                event
                            ) =>
                                event.stopPropagation()
                            }
                        >

                            <div className="admin-card-header">

                                <div>

                                    <h3>
                                        Manage Seats
                                    </h3>

                                    <p>
                                        {
                                            selectedTrip.origin
                                        }{" "}
                                        →{" "}
                                        {
                                            selectedTrip.destination
                                        }
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="vehicle-close-button"
                                    onClick={
                                        closeSeatModal
                                    }
                                >
                                    ×
                                </button>

                            </div>

                            <div
                                style={{
                                    display:
                                        "grid",
                                    gridTemplateColumns:
                                        "repeat(auto-fit, minmax(180px, 1fr))",
                                    gap:
                                        "15px",
                                    marginBottom:
                                        "20px"
                                }}
                            >

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Vehicle
                                        </span>

                                        <strong>
                                            {
                                                selectedTrip.vehicle_number ||
                                                "N/A"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Vehicle Capacity
                                        </span>

                                        <strong>
                                            {
                                                selectedTrip.capacity ||
                                                0
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Total Seats
                                        </span>

                                        <strong>
                                            {
                                                totalSeats
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Available
                                        </span>

                                        <strong>
                                            {
                                                availableSeats
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Booked
                                        </span>

                                        <strong>
                                            {
                                                bookedSeats
                                            }
                                        </strong>
                                    </div>

                                </div>

                            </div>

                            {tripSeatsLoading && (
                                <div className="admin-empty-state">

                                    <div className="admin-empty-icon">
                                        ◷
                                    </div>

                                    <h4>
                                        Loading seats...
                                    </h4>

                                    <p>
                                        Loading seats for this trip.
                                    </p>

                                </div>
                            )}

                            {!tripSeatsLoading &&
                                tripSeatsError && (
                                    <div className="admin-empty-state">

                                        <div className="admin-empty-icon">
                                            !
                                        </div>

                                        <h4>
                                            {
                                                tripSeatsError
                                            }
                                        </h4>

                                        <p>
                                            Please make sure the BookRide
                                            backend and trip seat endpoint
                                            are running correctly.
                                        </p>

                                    </div>
                                )}

                            {!tripSeatsLoading &&
                                !tripSeatsError &&
                                tripSeats.length ===
                                    0 && (
                                    <div className="admin-empty-state">

                                        <div className="admin-empty-icon">
                                            ▦
                                        </div>

                                        <h4>
                                            No seats found for this trip
                                        </h4>

                                        <p>
                                            Seats should be generated
                                            automatically according to the
                                            selected vehicle capacity when
                                            the trip is created.
                                        </p>

                                    </div>
                                )}

                            {!tripSeatsLoading &&
                                !tripSeatsError &&
                                tripSeats.length >
                                    0 && (

                                    <div>

                                        <div
                                            style={{
                                                display:
                                                    "flex",
                                                justifyContent:
                                                    "space-between",
                                                alignItems:
                                                    "center",
                                                marginBottom:
                                                    "15px",
                                                flexWrap:
                                                    "wrap",
                                                gap:
                                                    "10px"
                                            }}
                                        >

                                            <div>

                                                <h4
                                                    style={{
                                                        margin: 0
                                                    }}
                                                >
                                                    Trip Seats
                                                </h4>

                                                <p
                                                    style={{
                                                        margin:
                                                            "5px 0 0",
                                                        color:
                                                            "#666"
                                                    }}
                                                >
                                                    Seats are assigned
                                                    automatically from the
                                                    selected vehicle capacity.
                                                </p>

                                            </div>

                                            <button
                                                type="button"
                                                className="vehicle-edit-button"
                                                onClick={() =>
                                                    fetchTripSeats(
                                                        selectedTrip
                                                    )
                                                }
                                                disabled={
                                                    tripSeatsLoading
                                                }
                                            >
                                                Refresh Seats
                                            </button>

                                        </div>

                                        <div
                                            style={{
                                                display:
                                                    "grid",
                                                gridTemplateColumns:
                                                    "repeat(auto-fill, minmax(90px, 1fr))",
                                                gap:
                                                    "12px"
                                            }}
                                        >

                                            {tripSeats.map(
                                                (seat) => {

                                                    const status =
                                                        String(
                                                            seat.status ||
                                                            "available"
                                                        ).toLowerCase();

                                                    const isAvailable =
                                                        status ===
                                                        "available";

                                                    return (
                                                        <div
                                                            key={
                                                                seat.id ||
                                                                seat.seat_id ||
                                                                seat.seat_number
                                                            }
                                                            style={{
                                                                border:
                                                                    "1px solid #ddd",
                                                                borderRadius:
                                                                    "10px",
                                                                padding:
                                                                    "15px 8px",
                                                                textAlign:
                                                                    "center",
                                                                background:
                                                                    isAvailable
                                                                        ? "#f0f9f3"
                                                                        : "#fff4f4"
                                                            }}
                                                        >

                                                            <div
                                                                style={{
                                                                    fontWeight:
                                                                        "700",
                                                                    fontSize:
                                                                        "16px",
                                                                    marginBottom:
                                                                        "6px"
                                                                }}
                                                            >
                                                                {
                                                                    seat.seat_number ||
                                                                    seat.number ||
                                                                    `Seat ${seat.id}`
                                                                }
                                                            </div>

                                                            <span
                                                                className={`admin-status ${
                                                                    isAvailable
                                                                        ? "active"
                                                                        : "inactive"
                                                                }`}
                                                            >
                                                                {
                                                                    seat.status ||
                                                                    "available"
                                                                }
                                                            </span>

                                                        </div>
                                                    );
                                                }
                                            )}

                                        </div>

                                    </div>
                                )}

                            <div
                                className="vehicle-form-actions"
                                style={{
                                    marginTop:
                                        "25px"
                                }}
                            >

                                <button
                                    type="button"
                                    className="vehicle-cancel-button"
                                    onClick={
                                        closeSeatModal
                                    }
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>
                )}

            {/* =====================================================
                PAYMENT DETAILS MODAL
                ONLY FOR PAYMENTS
            ===================================================== */}

            {showPaymentDetails &&
                selectedPayment && (
                    <div
                        style={{
                            position:
                                "fixed",
                            inset: 0,
                            background:
                                "rgba(0, 0, 0, 0.55)",
                            display:
                                "flex",
                            alignItems:
                                "center",
                            justifyContent:
                                "center",
                            zIndex:
                                10000,
                            padding:
                                "20px"
                        }}
                        onClick={
                            closePaymentDetails
                        }
                    >

                        <div
                            className="admin-card"
                            style={{
                                width:
                                    "100%",
                                maxWidth:
                                    "800px",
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

                            <div className="admin-card-header">

                                <div>

                                    <h3>
                                        Payment Details
                                    </h3>

                                    <p>
                                        {
                                            selectedPayment.transaction_reference ||
                                            `Payment #${selectedPayment.id}`
                                        }
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="vehicle-close-button"
                                    onClick={
                                        closePaymentDetails
                                    }
                                >
                                    ×
                                </button>

                            </div>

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

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Payment ID
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.id
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Booking Reference
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.booking_reference ||
                                                `#${selectedPayment.booking_id ||
                                                    "-"}`
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Passenger
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.passenger_name ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Email
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.passenger_email ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Amount
                                        </span>

                                        <strong>
                                            {Number(
                                                selectedPayment.amount ||
                                                    0
                                            ).toLocaleString()}{" "}
                                            RWF
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Payment Method
                                        </span>

                                        <strong>
                                            {String(
                                                selectedPayment.payment_method ||
                                                    "-"
                                            )
                                                .replace(
                                                    "_",
                                                    " "
                                                )
                                                .replace(
                                                    /\b\w/g,
                                                    (letter) =>
                                                        letter.toUpperCase()
                                                )}
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Payment Status
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.payment_status ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Booking Status
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.booking_status ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Transaction Reference
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.transaction_reference ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Paid At
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.paid_at
                                                    ? new Date(
                                                          selectedPayment.paid_at
                                                      ).toLocaleString()
                                                    : "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Created At
                                        </span>

                                        <strong>
                                            {
                                                selectedPayment.created_at
                                                    ? new Date(
                                                          selectedPayment.created_at
                                                      ).toLocaleString()
                                                    : "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                            </div>

                            <div
                                className="vehicle-form-actions"
                                style={{
                                    marginTop:
                                        "25px"
                                }}
                            >

                                <button
                                    type="button"
                                    className="vehicle-cancel-button"
                                    onClick={
                                        closePaymentDetails
                                    }
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>
                )}

            {/* =====================================================
                BOOKING DETAILS MODAL
                ONLY FOR BOOKINGS
            ===================================================== */}

            {showBookingDetails &&
                selectedBooking && (
                    <div
                        style={{
                            position:
                                "fixed",
                            inset: 0,
                            background:
                                "rgba(0, 0, 0, 0.55)",
                            display:
                                "flex",
                            alignItems:
                                "center",
                            justifyContent:
                                "center",
                            zIndex:
                                10000,
                            padding:
                                "20px"
                        }}
                        onClick={
                            closeBookingDetails
                        }
                    >

                        <div
                            className="admin-card"
                            style={{
                                width:
                                    "100%",
                                maxWidth:
                                    "800px",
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

                            <div className="admin-card-header">

                                <div>

                                    <h3>
                                        Booking Details
                                    </h3>

                                    <p>
                                        {
                                            selectedBooking.booking_reference ||
                                            `Booking #${selectedBooking.id}`
                                        }
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="vehicle-close-button"
                                    onClick={
                                        closeBookingDetails
                                    }
                                >
                                    ×
                                </button>

                            </div>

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

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Booking ID
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.id
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Booking Reference
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.booking_reference ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Passenger
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.passenger_name ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Email
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.passenger_email ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Origin
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.origin ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Destination
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.destination ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Vehicle
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.vehicle_number ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Seat
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.seat_number ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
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

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Payment Method
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.payment_method ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Payment Status
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.payment_status ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Booking Status
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.booking_status ||
                                                "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Travel Date
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.travel_date
                                                    ? new Date(
                                                          selectedBooking.travel_date
                                                      ).toLocaleDateString()
                                                    : "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Departure Time
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.departure_time
                                                    ? String(
                                                          selectedBooking.departure_time
                                                      ).slice(
                                                          0,
                                                          5
                                                      )
                                                    : "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-stat-card">

                                    <div>
                                        <span>
                                            Booked At
                                        </span>

                                        <strong>
                                            {
                                                selectedBooking.booked_at
                                                    ? new Date(
                                                          selectedBooking.booked_at
                                                      ).toLocaleString()
                                                    : "-"
                                            }
                                        </strong>
                                    </div>

                                </div>

                            </div>

                            <div className="vehicle-form-actions">

                                {selectedBooking.booking_status !==
                                    "confirmed" &&
                                    selectedBooking.booking_status !==
                                        "completed" && (
                                        <button
                                            type="button"
                                            className="vehicle-save-button"
                                            onClick={() =>
                                                updateBookingStatus(
                                                    selectedBooking,
                                                    "confirmed"
                                                )
                                            }
                                            disabled={
                                                bookingStatusLoading
                                            }
                                        >
                                            {bookingStatusLoading
                                                ? "Updating..."
                                                : "Confirm Booking"}
                                        </button>
                                    )}

                                {selectedBooking.booking_status !==
                                    "cancelled" &&
                                    selectedBooking.booking_status !==
                                        "completed" && (
                                        <button
                                            type="button"
                                            className="vehicle-delete-button"
                                            onClick={() =>
                                                updateBookingStatus(
                                                    selectedBooking,
                                                    "cancelled"
                                                )
                                            }
                                            disabled={
                                                bookingStatusLoading
                                            }
                                        >
                                            Cancel Booking
                                        </button>
                                    )}

                                {selectedBooking.booking_status ===
                                    "confirmed" && (
                                    <button
                                        type="button"
                                        className="vehicle-status-button activate"
                                        onClick={() =>
                                            updateBookingStatus(
                                                selectedBooking,
                                                "completed"
                                            )
                                        }
                                        disabled={
                                            bookingStatusLoading
                                        }
                                    >
                                        Complete Booking
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className="vehicle-cancel-button"
                                    onClick={
                                        closeBookingDetails
                                    }
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>
                )}

        </div>
    );
}

export default AdminDashboard;

 
