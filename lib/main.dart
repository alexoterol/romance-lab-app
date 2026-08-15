import 'package:flutter/material.dart';
import 'screens/home_screen.dart';

void main() {
  runApp(const RomanceLabApp());
}

class RomanceLabApp extends StatelessWidget {
  const RomanceLabApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Romance Lab',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
        useMaterial3: true,
      ),
      home: const HomeScreen(),
    );
  }
}
