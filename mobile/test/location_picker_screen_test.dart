import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:linksbridge/features/home/presentation/location_picker_screen.dart';

void main() {
  testWidgets('selects a city from the state location picker', (tester) async {
    String? selectedLocation;

    await tester.pumpWidget(
      MaterialApp(
        home: Builder(
          builder: (context) => Scaffold(
            body: TextButton(
              onPressed: () async {
                selectedLocation =
                    await Navigator.of(
                      context,
                      rootNavigator: true,
                    ).push<String>(
                      MaterialPageRoute<String>(
                        builder: (_) => const LocationPickerScreen(),
                      ),
                    );
              },
              child: const Text('Open picker'),
            ),
          ),
        ),
      ),
    );

    await tester.tap(find.text('Open picker'));
    await tester.pumpAndSettle();
    expect(find.text('All in India'), findsOneWidget);

    final telangana = find.text('Telangana');
    await tester.scrollUntilVisible(
      telangana,
      240,
      scrollable: find.byType(Scrollable).last,
    );
    await tester.ensureVisible(telangana);
    await tester.pumpAndSettle();
    await tester.tap(telangana);
    await tester.pumpAndSettle();
    expect(find.text('CHOOSE CITY'), findsOneWidget);
    expect(find.text('Hyderabad, Telangana'), findsOneWidget);

    await tester.tap(find.text('Hyderabad, Telangana'));
    await tester.pumpAndSettle();
    expect(selectedLocation, 'Hyderabad, Telangana');
  });
}
