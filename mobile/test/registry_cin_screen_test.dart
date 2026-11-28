import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:linksbridge/core/router/app_routes.dart';
import 'package:linksbridge/features/auth/application/account_controller.dart';
import 'package:linksbridge/features/registry/application/registry_submissions_controller.dart';
import 'package:linksbridge/features/registry/data/registry_submission.dart';
import 'package:linksbridge/features/registry/presentation/registry_cin_screen.dart';

void main() {
  testWidgets('manual location can be submitted without coordinates', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(430, 1800);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    final submissions = _RecordingSubmissions();
    final router = GoRouter(
      initialLocation: '/registry',
      routes: [
        GoRoute(
          path: '/registry',
          name: 'registry',
          builder: (_, _) => const RegistryCinScreen(),
        ),
        GoRoute(
          path: AppRoutes.sellTabPath,
          name: AppRoutes.sellTab,
          builder: (_, _) => const Scaffold(body: Text('Sell screen')),
        ),
        GoRoute(
          path: AppRoutes.loginPath,
          name: AppRoutes.login,
          builder: (_, _) => const Scaffold(body: Text('Login screen')),
        ),
      ],
    );
    addTearDown(router.dispose);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          accountControllerProvider.overrideWith(_SignedInAccount.new),
          registrySubmissionsProvider.overrideWith(() => submissions),
        ],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.byType(DropdownButtonFormField<String>));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Pvt Ltd').last);
    await tester.pumpAndSettle();

    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'Harborline Components');
    await tester.enterText(fields.at(2), '9876543210');
    await tester.enterText(fields.at(3), 'seller@example.com');
    await tester.enterText(fields.last, 'Hyderabad, Telangana, India');

    await tester.ensureVisible(find.text('Submit'));
    await tester.tap(find.text('Submit'));
    await tester.pumpAndSettle();

    expect(submissions.submittedLocation, 'Hyderabad, Telangana, India');
    expect(submissions.submittedLatitude, isNull);
    expect(submissions.submittedLongitude, isNull);
    expect(find.text('Sell screen'), findsOneWidget);
  });
}

class _SignedInAccount extends AccountController {
  @override
  AppAccount? build() =>
      const AppAccount(name: 'Seller', contact: 'seller@example.com');
}

class _RecordingSubmissions extends RegistrySubmissionsController {
  String? submittedLocation;
  double? submittedLatitude;
  double? submittedLongitude;

  @override
  Future<List<RegistrySubmission>> build() async => const [];

  @override
  Future<RegistrySubmission> submit({
    required String companyType,
    required String companyName,
    String? cin,
    required String directorContact,
    required String directorEmail,
    required String location,
    double? latitude,
    double? longitude,
  }) async {
    submittedLocation = location;
    submittedLatitude = latitude;
    submittedLongitude = longitude;
    return RegistrySubmission(
      id: 'registry-id',
      companyType: companyType,
      companyTypeLabel: 'Pvt Ltd',
      companyName: companyName,
      cin: cin,
      directorContact: directorContact,
      directorEmail: directorEmail,
      location: location,
      status: 'PENDING',
    );
  }
}
