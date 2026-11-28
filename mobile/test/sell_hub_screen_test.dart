import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:linksbridge/core/theme/app_colors.dart';
import 'package:linksbridge/features/auth/application/account_controller.dart';
import 'package:linksbridge/features/home/presentation/sell_hub_screen.dart';
import 'package:linksbridge/features/registry/application/registry_submissions_controller.dart';
import 'package:linksbridge/features/registry/data/registry_submission.dart';

void main() {
  testWidgets(
    'sell company row shows seller avatar, name, location, and actions',
    (tester) async {
      tester.view.physicalSize = const Size(320, 800);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            accountControllerProvider.overrideWith(_SignedInAccount.new),
            registrySubmissionsProvider.overrideWith(_Submissions.new),
          ],
          child: const MaterialApp(home: SellHubScreen()),
        ),
      );
      await tester.pumpAndSettle();
      final layoutException = tester.takeException();
      expect(layoutException, isNull);

      final companyRow = find
          .ancestor(
            of: find.text('Harborline Components'),
            matching: find.byType(Row),
          )
          .first;
      expect(find.text('Your Companies'), findsOneWidget);
      expect(find.text('Register CIN'), findsNothing);
      expect(find.text('Companies submitted from Registry CIN'), findsNothing);
      expect(
        find.text(
          'Registry details must be approved before you can complete listing setup.',
        ),
        findsNothing,
      );
      expect(find.text('Harborline Components'), findsOneWidget);
      expect(find.text('S'), findsOneWidget);
      expect(
        tester.widget<Text>(find.text('Harborline Components')).style?.color,
        AppColors.textPrimary,
      );
      expect(
        find.descendant(of: companyRow, matching: find.text('Approved')),
        findsOneWidget,
      );
      expect(
        find.descendant(of: companyRow, matching: find.text('Setup')),
        findsOneWidget,
      );
      final setupButton = find
          .ancestor(of: find.text('Setup'), matching: find.byType(TextButton))
          .first;
      final statusChip = find
          .ancestor(of: find.text('Approved'), matching: find.byType(Container))
          .first;
      expect(
        tester.getSize(setupButton).height,
        greaterThan(tester.getSize(statusChip).height),
      );
      expect(find.text('Pvt Ltd'), findsNothing);
      expect(find.text('CIN U72900TG2018PTC123456'), findsNothing);
      expect(find.text('Hyderabad, Telangana, India'), findsOneWidget);
    },
  );
}

class _SignedInAccount extends AccountController {
  @override
  AppAccount? build() =>
      const AppAccount(name: 'Seller', contact: 'seller@example.com');
}

class _Submissions extends RegistrySubmissionsController {
  @override
  Future<List<RegistrySubmission>> build() async => const [
    RegistrySubmission(
      id: 'registry-id',
      companyType: 'pvt-ltd',
      companyTypeLabel: 'Pvt Ltd',
      companyName: 'Harborline Components',
      cin: 'U72900TG2018PTC123456',
      directorContact: '9876543210',
      directorEmail: 'seller@example.com',
      location: 'Hyderabad, Telangana, India',
      status: 'APPROVED',
    ),
  ];
}
