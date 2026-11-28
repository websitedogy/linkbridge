import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../registry/data/location_detector.dart';

class LocationPickerScreen extends StatefulWidget {
  const LocationPickerScreen({super.key});

  @override
  State<LocationPickerScreen> createState() => _LocationPickerScreenState();
}

class _LocationPickerScreenState extends State<LocationPickerScreen> {
  static const _states = [
    'Andaman and Nicobar Islands',
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chandigarh',
    'Chhattisgarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'New Delhi, Delhi',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jammu and Kashmir',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Ladakh',
    'Lakshadweep',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Puducherry',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
  ];

  static const _popularLocations = [
    'Ahmedabad, Gujarat',
    'Bengaluru, Karnataka',
    'Bhopal, Madhya Pradesh',
    'Bhubaneswar, Odisha',
    'Chennai, Tamil Nadu',
    'Delhi',
    'Hyderabad, Telangana',
    'Indore, Madhya Pradesh',
    'Jaipur, Rajasthan',
    'Kochi, Kerala',
    'Kolkata, West Bengal',
    'Lucknow, Uttar Pradesh',
    'Mumbai, Maharashtra',
    'Mysuru, Karnataka',
    'Patna, Bihar',
    'Pune, Maharashtra',
    'Surat, Gujarat',
    'Thiruvananthapuram, Kerala',
    'Visakhapatnam, Andhra Pradesh',
    'Warangal, Telangana',
  ];

  static const _citiesByState = <String, List<String>>{
    'Andhra Pradesh': ['Vijayawada', 'Visakhapatnam'],
    'Assam': ['Guwahati'],
    'Bihar': ['Patna'],
    'Delhi': ['New Delhi'],
    'Gujarat': ['Ahmedabad', 'Surat'],
    'Karnataka': ['Bengaluru', 'Mysuru'],
    'Kerala': ['Kochi', 'Thiruvananthapuram'],
    'Madhya Pradesh': ['Bhopal', 'Indore'],
    'Maharashtra': ['Mumbai', 'Pune'],
    'Odisha': ['Bhubaneswar'],
    'Rajasthan': ['Jaipur'],
    'Tamil Nadu': ['Chennai'],
    'Telangana': ['Hyderabad', 'Warangal'],
    'Uttar Pradesh': ['Lucknow'],
    'West Bengal': ['Kolkata'],
  };

  final _searchController = TextEditingController();
  final _locationDetector = LocationDetector();
  var _detectingLocation = false;
  String? _selectedState;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _selectLocation(String location) {
    Navigator.of(context, rootNavigator: true).pop(location);
  }

  void _openState(String state) {
    FocusManager.instance.primaryFocus?.unfocus();
    setState(() {
      _selectedState = state;
      _searchController.clear();
    });
  }

  void _returnToStates() {
    FocusManager.instance.primaryFocus?.unfocus();
    setState(() {
      _selectedState = null;
      _searchController.clear();
    });
  }

  Future<void> _detectLocation() async {
    if (_detectingLocation) return;
    setState(() => _detectingLocation = true);
    try {
      final detected = await _locationDetector.detect();
      if (mounted) _selectLocation(detected.label);
    } on LocationDetectException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(error.message)));
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Could not detect your location. Try again.'),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _detectingLocation = false);
    }
  }

  List<String> get _matchingLocations {
    final query = _searchController.text.trim().toLowerCase();
    if (_selectedState != null) {
      return (_citiesByState[_selectedState] ?? const <String>[])
          .map((city) => '$city, $_selectedState')
          .where((location) => location.toLowerCase().contains(query))
          .toList();
    }
    if (query.isEmpty) return _states;
    return {
      ..._popularLocations,
      ..._states,
    }.where((location) => location.toLowerCase().contains(query)).toList();
  }

  @override
  Widget build(BuildContext context) {
    final query = _searchController.text.trim();
    final locations = _matchingLocations;

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: const SystemUiOverlayStyle(
        statusBarColor: Color(0xFF153C83),
        statusBarIconBrightness: Brightness.light,
        statusBarBrightness: Brightness.dark,
      ),
      child: Scaffold(
        backgroundColor: Colors.white,
        body: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(2, 2, 16, 8),
                child: SizedBox(
                  height: 44,
                  child: Row(
                    children: [
                      IconButton(
                        tooltip: _selectedState == null
                            ? 'Close location picker'
                            : 'Back to states',
                        onPressed: _selectedState == null
                            ? () => Navigator.of(
                                context,
                                rootNavigator: true,
                              ).pop()
                            : _returnToStates,
                        icon: Icon(
                          _selectedState == null
                              ? Icons.close
                              : Icons.arrow_back,
                          size: 23,
                        ),
                        color: const Color(0xFF1F2937),
                      ),
                      const SizedBox(width: 8),
                      const Text(
                        'Location',
                        style: TextStyle(
                          color: Color(0xFF1F2937),
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Container(
                height: 42,
                margin: const EdgeInsets.symmetric(horizontal: 12),
                decoration: BoxDecoration(
                  border: Border.all(color: const Color(0xFFE2E5E9)),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: TextField(
                  controller: _searchController,
                  onChanged: (_) => setState(() {}),
                  textInputAction: TextInputAction.search,
                  decoration: const InputDecoration(
                    border: InputBorder.none,
                    contentPadding: EdgeInsets.symmetric(vertical: 10),
                    hintText: 'Search city, area or neighbourhood',
                    hintStyle: TextStyle(
                      color: Color(0xFF8A8F98),
                      fontSize: 14,
                    ),
                    prefixIcon: Icon(
                      Icons.search,
                      size: 20,
                      color: Color(0xFF4B5563),
                    ),
                  ),
                ),
              ),
              InkWell(
                onTap: _detectLocation,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(12, 10, 16, 10),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.my_location,
                        color: Color(0xFF3977FF),
                        size: 18,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Use current location',
                              style: TextStyle(
                                color: Color(0xFF3977FF),
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            Text(
                              _detectingLocation
                                  ? 'Finding your location...'
                                  : 'Enable Location',
                              style: const TextStyle(
                                color: Color(0xFF555B64),
                                fontSize: 11,
                              ),
                            ),
                          ],
                        ),
                      ),
                      if (_detectingLocation)
                        const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        ),
                    ],
                  ),
                ),
              ),
              const Divider(height: 1, color: Color(0xFFD9DDE2)),
              Padding(
                padding: const EdgeInsets.fromLTRB(12, 12, 12, 3),
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: Text(
                    query.isNotEmpty
                        ? 'SEARCH RESULTS'
                        : _selectedState == null
                        ? 'CHOOSE STATE'
                        : 'CHOOSE CITY',
                    style: const TextStyle(
                      color: Color(0xFF8A8F98),
                      fontSize: 10,
                      fontWeight: FontWeight.w500,
                      letterSpacing: 0.3,
                    ),
                  ),
                ),
              ),
              Expanded(
                child: ListView(
                  padding: EdgeInsets.zero,
                  children: [
                    if (query.isEmpty && _selectedState == null)
                      _LocationRow(
                        title: 'All in India',
                        color: const Color(0xFF3977FF),
                        onTap: () => _selectLocation('All in India'),
                      ),
                    if (_selectedState != null) ...[
                      _LocationRow(
                        title: 'All of $_selectedState',
                        color: const Color(0xFF3977FF),
                        onTap: () => _selectLocation(_selectedState!),
                      ),
                      for (final location in locations)
                        _LocationRow(
                          title: location,
                          onTap: () => _selectLocation(location),
                        ),
                      if (query.isNotEmpty && locations.isEmpty)
                        _LocationRow(
                          title: 'Use "$query"',
                          onTap: () => _selectLocation(query),
                        ),
                    ] else if (query.isEmpty) ...[
                      for (final state in locations)
                        _LocationRow(
                          title: state,
                          showChevron: true,
                          onTap: () => _openState(state),
                        ),
                    ] else if (locations.isEmpty)
                      _LocationRow(
                        title: 'Use "$query"',
                        onTap: () => _selectLocation(query),
                      )
                    else
                      for (final location in locations)
                        _LocationRow(
                          title: location,
                          showChevron: _states.contains(location),
                          onTap: _states.contains(location)
                              ? () => _openState(location)
                              : () => _selectLocation(location),
                        ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _LocationRow extends StatelessWidget {
  const _LocationRow({
    required this.title,
    required this.onTap,
    this.color = const Color(0xFF111827),
    this.showChevron = false,
  });

  final String title;
  final Color color;
  final bool showChevron;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: SizedBox(
        height: 40,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14),
          child: Row(
            children: [
              Expanded(
                child: Text(
                  title,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(color: color, fontSize: 14),
                ),
              ),
              if (showChevron)
                const Icon(Icons.chevron_right, size: 20, color: Colors.black),
            ],
          ),
        ),
      ),
    );
  }
}
