package com.playverse.config;

import com.playverse.document.*;
import com.playverse.enums.Role;
import com.playverse.enums.TournamentStatus;
import com.playverse.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
@Profile("dev")
public class DevDataSeeder implements CommandLineRunner {

    private final GameRepository gameRepo;
    private final GameCategoryRepository catRepo;
    private final BannerRepository bannerRepo;
    private final DailyRewardRepository dailyRewardRepo;
    private final TournamentRepository tournamentRepo;
    private final UserRepository userRepo;
    private final WalletRepository walletRepo;
    private final VideoRepository videoRepo;
    private final AstroArticleRepository astroRepo;
    private final PlatformSettingRepository settingRepo;
    private final DiamondBundleRepository bundleRepo;
    private final PasswordEncoder encoder;

    public DevDataSeeder(
            GameRepository gameRepo,
            GameCategoryRepository catRepo,
            BannerRepository bannerRepo,
            DailyRewardRepository dailyRewardRepo,
            TournamentRepository tournamentRepo,
            UserRepository userRepo,
            WalletRepository walletRepo,
            VideoRepository videoRepo,
            AstroArticleRepository astroRepo,
            PlatformSettingRepository settingRepo,
            DiamondBundleRepository bundleRepo,
            PasswordEncoder encoder) {
        this.gameRepo = gameRepo;
        this.catRepo = catRepo;
        this.bannerRepo = bannerRepo;
        this.dailyRewardRepo = dailyRewardRepo;
        this.tournamentRepo = tournamentRepo;
        this.userRepo = userRepo;
        this.walletRepo = walletRepo;
        this.videoRepo = videoRepo;
        this.astroRepo = astroRepo;
        this.settingRepo = settingRepo;
        this.bundleRepo = bundleRepo;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (!settingRepo.existsById(PlatformSetting.DEFAULT_ID)) {
            settingRepo.save(new PlatformSetting());
        }

        if (catRepo.count() == 0) {
            List<String[]> cats = List.of(
                    new String[] { "ALL", "All Games", "#8B20E8" },
                    new String[] { "BOARD", "Board Games", "#FF1688" },
                    new String[] { "PUZZLE", "Puzzle Games", "#00BFFF" },
                    new String[] { "ARCADE", "Arcade Games", "#FF1838" },
                    new String[] { "SPORTS", "Sports Games", "#65DC00" },
                    new String[] { "MULTIPLAYER", "Multiplayer", "#7515C4" },
                    new String[] { "CASUAL", "Casual Games", "#FFD700" },
                    new String[] { "STRATEGY", "Strategy Games", "#581A83" });
            for (int i = 0; i < cats.size(); i++) {
                GameCategory c = new GameCategory();
                c.setCode(cats.get(i)[0]);
                c.setName(cats.get(i)[1]);
                c.setColorHex(cats.get(i)[2]);
                c.setDisplayOrder(i + 1);
                catRepo.save(c);
            }
        }

        if (catRepo.findAll().stream().noneMatch(c -> "SURVIVAL".equalsIgnoreCase(c.getCode()))) {
            GameCategory survival = new GameCategory();
            survival.setCode("SURVIVAL");
            survival.setName("Survival Games");
            survival.setColorHex("#FF6B00");
            survival.setDisplayOrder(9);
            catRepo.save(survival);
        }

        if (catRepo.findAll().stream().noneMatch(c -> "ACTION".equalsIgnoreCase(c.getCode()))) {
            GameCategory action = new GameCategory();
            action.setCode("ACTION");
            action.setName("Action Games");
            action.setColorHex("#FF1838");
            action.setDisplayOrder(10);
            catRepo.save(action);
        }

        if (gameRepo.findByGameCode("SUBWAY_SURF").isEmpty()) {
            Game ss = new Game();
            ss.setGameCode("SUBWAY_SURF");
            ss.setName("Subway Surf");
            ss.setSlug("subway-surf");
            ss.setDescription(
                    "Dash along busy train tracks, dodge oncoming trains, and collect coins in this Unity WebGL endless runner.");
            ss.setInstructions(
                    "Swipe or use arrow keys / WASD to switch lanes, jump, and slide past obstacles.");
            ss.setThumbnail("/games/subway-surf/banner.jpg");
            ss.setBanner("/games/subway-surf/banner.jpg");
            ss.setCategory("ARCADE");
            ss.setEngine("UNITY_WEBGL");
            ss.setGameUrl("/games/subway-surf/index.html");
            ss.setOrientation("PORTRAIT");
            ss.setAspectRatio("9:16");
            ss.setVersion("1.0.0");
            ss.setStatus("ACTIVE");
            ss.setUnityLoaderType("UNITY_2019");
            ss.setUnityVersion("2019.4.41f2");
            ss.setPracticeModeOnly(true);
            ss.setRewardsEnabled(false);
            ss.setLeaderboardEnabled(false);
            ss.setMultiplayer(false);
            ss.setFeatured(true);
            ss.setTrending(true);
            ss.setEnabled(true);
            ss.setEngineImplemented(true);
            ss.setBadge("NEW");
            ss.setDisplayOrder(0);
            ss.setPlayCount(0L);
            ss.setSupportedModes(List.of("PRACTICE"));
            ss.setCreatedAt(Instant.now());
            ss.setUpdatedAt(Instant.now());
            gameRepo.save(ss);
        } else {
            gameRepo.findByGameCode("SUBWAY_SURF").ifPresent(ss -> {
                ss.setDisplayOrder(0);
                ss.setOrientation("PORTRAIT");
                ss.setAspectRatio("9:16");
                ss.setThumbnail("/games/subway-surf/banner.jpg");
                ss.setBanner("/games/subway-surf/banner.jpg");
                ss.setGameUrl("/games/subway-surf/index.html");
                ss.setUpdatedAt(Instant.now());
                gameRepo.save(ss);
            });
        }

        if (gameRepo.findByGameCode("MONSTER_SURVIVAL").isEmpty()) {
            Game ms = new Game();
            ms.setGameCode("MONSTER_SURVIVAL");
            ms.setName("Monster Survival");
            ms.setSlug("monster-survival");
            ms.setDescription(
                    "Survive endless waves of monsters in this fast-paced portrait Unity WebGL survival shooter.");
            ms.setInstructions(
                    "Move and dodge incoming monster waves. Survive as long as possible to beat your personal best!");
            ms.setThumbnail("/games/monster-survival/banner.jpg");
            ms.setBanner("/games/monster-survival/banner.jpg");
            ms.setCategory("SURVIVAL");
            ms.setEngine("UNITY_WEBGL");
            ms.setGameUrl("/games/monster-survival/index.html");
            ms.setOrientation("PORTRAIT");
            ms.setAspectRatio("9:16");
            ms.setVersion("1.0.0");
            ms.setStatus("ACTIVE");
            ms.setUnityLoaderType("UNITY_2019");
            ms.setUnityVersion("2019.4.41f2");
            ms.setPracticeModeOnly(true);
            ms.setRewardsEnabled(false);
            ms.setLeaderboardEnabled(false);
            ms.setMultiplayer(false);
            ms.setFeatured(true);
            ms.setTrending(true);
            ms.setEnabled(true);
            ms.setEngineImplemented(true);
            ms.setBadge("NEW");
            ms.setDisplayOrder(2);
            ms.setPlayCount(1250L);
            ms.setSupportedModes(List.of("PRACTICE"));
            ms.setCreatedAt(Instant.now());
            ms.setUpdatedAt(Instant.now());
            gameRepo.save(ms);
        } else {
            gameRepo.findByGameCode("MONSTER_SURVIVAL").ifPresent(ms -> {
                if (ms.getDisplayOrder() < 2) {
                    ms.setDisplayOrder(2);
                    ms.setUpdatedAt(Instant.now());
                    gameRepo.save(ms);
                }
            });
        }

        if (gameRepo.findByGameCode("ROAD_CROSS_ULTRA").isEmpty()) {
            Game rcu = new Game();
            rcu.setGameCode("ROAD_CROSS_ULTRA");
            rcu.setName("Road Cross Ultra");
            rcu.setSlug("road-cross-ultra");
            rcu.setDescription(
                    "Dash across busy highways, dodge speeding traffic, and clear levels in this Unity WebGL arcade hit.");
            rcu.setInstructions(
                    "Use arrow keys, WASD, or swipe/tap controls to cross roads safely and advance through levels.");
            rcu.setThumbnail("/games/road-cross-ultra/banner.jpg");
            rcu.setBanner("/games/road-cross-ultra/banner.jpg");
            rcu.setCategory("ARCADE");
            rcu.setEngine("UNITY_WEBGL");
            rcu.setGameUrl("/games/road-cross-ultra/index.html");
            rcu.setOrientation("LANDSCAPE");
            rcu.setAspectRatio("16:10");
            rcu.setVersion("1.0.0");
            rcu.setStatus("ACTIVE");
            rcu.setUnityLoaderType("UNITY_2019");
            rcu.setUnityVersion("2019.4.41f2");
            rcu.setPracticeModeOnly(true);
            rcu.setRewardsEnabled(false);
            rcu.setLeaderboardEnabled(false);
            rcu.setMultiplayer(false);
            rcu.setFeatured(true);
            rcu.setTrending(true);
            rcu.setEnabled(true);
            rcu.setEngineImplemented(true);
            rcu.setBadge("NEW");
            rcu.setDisplayOrder(3);
            rcu.setPlayCount(1180L);
            rcu.setSupportedModes(List.of("PRACTICE"));
            rcu.setCreatedAt(Instant.now());
            rcu.setUpdatedAt(Instant.now());
            gameRepo.save(rcu);
        } else {
            gameRepo.findByGameCode("ROAD_CROSS_ULTRA").ifPresent(rcu -> {
                if (rcu.getDisplayOrder() < 3) {
                    rcu.setDisplayOrder(3);
                    rcu.setUpdatedAt(Instant.now());
                    gameRepo.save(rcu);
                }
            });
        }

        if (gameRepo.findByGameCode("FLY_FOR_FUN").isEmpty()) {
            Game fff = new Game();
            fff.setGameCode("FLY_FOR_FUN");
            fff.setName("Fly For Fun");
            fff.setSlug("fly-for-fun");
            fff.setDescription(
                    "Soar through the skies, dodge obstacles, and master aerial flight in this Unity WebGL action game.");
            fff.setInstructions(
                    "Use arrow keys, WASD, or touch controls to steer and fly through rings and obstacles.");
            fff.setThumbnail("/games/fly-for-fun/banner.jpg");
            fff.setBanner("/games/fly-for-fun/banner.jpg");
            fff.setCategory("ACTION");
            fff.setEngine("UNITY_WEBGL");
            fff.setGameUrl("/games/fly-for-fun/index.html");
            fff.setOrientation("LANDSCAPE");
            fff.setAspectRatio("16:9");
            fff.setVersion("1.0.0");
            fff.setStatus("ACTIVE");
            fff.setUnityLoaderType("UNITY_2019");
            fff.setUnityVersion("2019.4.41f2");
            fff.setPracticeModeOnly(true);
            fff.setRewardsEnabled(false);
            fff.setLeaderboardEnabled(false);
            fff.setMultiplayer(false);
            fff.setFeatured(true);
            fff.setTrending(true);
            fff.setEnabled(true);
            fff.setEngineImplemented(true);
            fff.setBadge("NEW");
            fff.setDisplayOrder(2);
            fff.setPlayCount(0L);
            fff.setSupportedModes(List.of("PRACTICE"));
            fff.setCreatedAt(Instant.now());
            fff.setUpdatedAt(Instant.now());
            gameRepo.save(fff);
        }

        if (gameRepo.findByGameCode("CAREER_RUSH").isEmpty()) {
            Game cr = new Game();
            cr.setGameCode("CAREER_RUSH");
            cr.setName("Carom Billiards");
            cr.setSlug("career-rush");
            cr.setDescription(
                    "Aim, strike, and pot your way to victory in this Unity WebGL Carom Billiards challenge.");
            cr.setInstructions("Use mouse or touch controls to aim and shoot. Clear the board to win!");
            cr.setThumbnail("/games/career-rush/banner.jpg");
            cr.setBanner("/games/career-rush/banner.jpg");
            cr.setCategory("ARCADE");
            cr.setEngine("UNITY_WEBGL");
            cr.setGameUrl("/games/career-rush/index.html");
            cr.setOrientation("PORTRAIT");
            cr.setAspectRatio("9:16");
            cr.setVersion("1.0.0");
            cr.setStatus("ACTIVE");
            cr.setUnityLoaderType("UNITY_2019");
            cr.setUnityVersion("2019.4.41f2");
            cr.setPracticeModeOnly(true);
            cr.setRewardsEnabled(false);
            cr.setLeaderboardEnabled(false);
            cr.setMultiplayer(false);
            cr.setFeatured(true);
            cr.setTrending(true);
            cr.setEnabled(true);
            cr.setEngineImplemented(true);
            cr.setBadge("NEW");
            cr.setDisplayOrder(3);
            cr.setPlayCount(0L);
            cr.setSupportedModes(List.of("PRACTICE"));
            cr.setCreatedAt(Instant.now());
            cr.setUpdatedAt(Instant.now());
            gameRepo.save(cr);
        } else {
            gameRepo.findByGameCode("CAREER_RUSH").ifPresent(cr -> {
                cr.setName("Carom Billiards");
                cr.setThumbnail("/games/career-rush/banner.jpg");
                cr.setBanner("/games/career-rush/banner.jpg");
                cr.setOrientation("PORTRAIT");
                cr.setAspectRatio("9:16");
                cr.setUpdatedAt(Instant.now());
                gameRepo.save(cr);
            });
        }

        if (gameRepo.findByGameCode("FRUIT_NINJA").isEmpty()) {
            Game fn = new Game();
            fn.setGameCode("FRUIT_NINJA");
            fn.setName("Fruit Ninja");
            fn.setSlug("fruit-ninja");
            fn.setDescription(
                    "Slice flying fruit with fast combos while avoiding bombs in this classic Unity WebGL arcade hit.");
            fn.setInstructions("Swipe with mouse or finger to slice fruit and build combos. Avoid bombs!");
            fn.setThumbnail("/games/fruit-ninja/banner.jpg");
            fn.setBanner("/games/fruit-ninja/banner.jpg");
            fn.setCategory("ARCADE");
            fn.setEngine("UNITY_WEBGL");
            fn.setGameUrl("/games/fruit-ninja/index.html");
            fn.setOrientation("PORTRAIT");
            fn.setAspectRatio("9:16");
            fn.setVersion("1.0.0");
            fn.setStatus("ACTIVE");
            fn.setUnityLoaderType("UNITY_2019");
            fn.setUnityVersion("2019.4.41f2");
            fn.setPracticeModeOnly(true);
            fn.setRewardsEnabled(false);
            fn.setLeaderboardEnabled(false);
            fn.setMultiplayer(false);
            fn.setFeatured(true);
            fn.setTrending(true);
            fn.setEnabled(true);
            fn.setEngineImplemented(true);
            fn.setBadge("NEW");
            fn.setDisplayOrder(4);
            fn.setPlayCount(0L);
            fn.setSupportedModes(List.of("PRACTICE"));
            fn.setCreatedAt(Instant.now());
            fn.setUpdatedAt(Instant.now());
            gameRepo.save(fn);
        } else {
            gameRepo.findByGameCode("FRUIT_NINJA").ifPresent(fn -> {
                fn.setOrientation("PORTRAIT");
                fn.setAspectRatio("9:16");
                fn.setUpdatedAt(Instant.now());
                gameRepo.save(fn);
            });
        }

        if (gameRepo.findByGameCode("BALLOON_POPPING").isEmpty()) {
            Game bp = new Game();
            bp.setGameCode("BALLOON_POPPING");
            bp.setName("Balloon Popping");
            bp.setSlug("balloon-popping");
            bp.setDescription("Pop colorful balloons before they float away in this fun Unity WebGL arcade game.");
            bp.setInstructions("Tap or click balloons to pop them and score points!");
            bp.setThumbnail("/games/balloon-popping/banner.jpg");
            bp.setBanner("/games/balloon-popping/banner.jpg");
            bp.setCategory("CASUAL");
            bp.setEngine("UNITY_WEBGL");
            bp.setGameUrl("/games/balloon-popping/index.html");
            bp.setOrientation("PORTRAIT");
            bp.setAspectRatio("9:16");
            bp.setVersion("1.0.0");
            bp.setStatus("ACTIVE");
            bp.setUnityLoaderType("UNITY_2019");
            bp.setUnityVersion("2019.4.41f2");
            bp.setPracticeModeOnly(true);
            bp.setRewardsEnabled(false);
            bp.setLeaderboardEnabled(false);
            bp.setMultiplayer(false);
            bp.setFeatured(true);
            bp.setTrending(true);
            bp.setEnabled(true);
            bp.setEngineImplemented(true);
            bp.setBadge("NEW");
            bp.setDisplayOrder(5);
            bp.setPlayCount(0L);
            bp.setSupportedModes(List.of("PRACTICE"));
            bp.setCreatedAt(Instant.now());
            bp.setUpdatedAt(Instant.now());
            gameRepo.save(bp);
        } else {
            gameRepo.findByGameCode("BALLOON_POPPING").ifPresent(bp -> {
                bp.setOrientation("PORTRAIT");
                bp.setAspectRatio("9:16");
                bp.setUpdatedAt(Instant.now());
                gameRepo.save(bp);
            });
        }

        if (gameRepo.findByGameCode("ZODIAC_RUNNER").isEmpty()) {
            Game zr = new Game();
            zr.setGameCode("ZODIAC_RUNNER");
            zr.setName("Zodiac Runner");
            zr.setSlug("zodiac-runner");
            zr.setDescription(
                    "Choose your zodiac gate, collect star power, and race to the finish in this 3D Unity WebGL runner!");
            zr.setInstructions("Swipe or drag left/right to steer through zodiac gates and dodge obstacles.");
            zr.setThumbnail("/games/zodiac-runner/banner.jpg");
            zr.setBanner("/games/zodiac-runner/banner.jpg");
            zr.setCategory("ARCADE");
            zr.setEngine("UNITY_WEBGL");
            zr.setGameUrl("/games/zodiac-runner/index.html");
            zr.setOrientation("PORTRAIT");
            zr.setAspectRatio("9:16");
            zr.setVersion("1.0.0");
            zr.setStatus("ACTIVE");
            zr.setUnityLoaderType("UNITY_2019");
            zr.setUnityVersion("2019.4.41f2");
            zr.setPracticeModeOnly(true);
            zr.setRewardsEnabled(false);
            zr.setLeaderboardEnabled(false);
            zr.setMultiplayer(false);
            zr.setFeatured(true);
            zr.setTrending(true);
            zr.setEnabled(true);
            zr.setEngineImplemented(true);
            zr.setBadge("NEW");
            zr.setDisplayOrder(6);
            zr.setPlayCount(0L);
            zr.setSupportedModes(List.of("PRACTICE"));
            zr.setCreatedAt(Instant.now());
            zr.setUpdatedAt(Instant.now());
            gameRepo.save(zr);
        } else {
            gameRepo.findByGameCode("ZODIAC_RUNNER").ifPresent(zr -> {
                zr.setOrientation("PORTRAIT");
                zr.setAspectRatio("9:16");
                zr.setThumbnail("/games/zodiac-runner/banner.jpg");
                zr.setBanner("/games/zodiac-runner/banner.jpg");
                zr.setGameUrl("/games/zodiac-runner/index.html");
                zr.setUpdatedAt(Instant.now());
                gameRepo.save(zr);
            });
        }

        gameRepo.findByGameCode("LUDO_MASTERS").ifPresent(gameRepo::delete);

        if (gameRepo.findByGameCode("LUDO_ONLINE").isEmpty()) {
            Game lo = new Game();
            lo.setGameCode("LUDO_ONLINE");
            lo.setName("Ludo Online");
            lo.setSlug("ludo-online");
            lo.setDescription(
                    "Roll the dice, race your tokens around the classic Ludo board, and challenge opponents in Ludo Online!");
            lo.setInstructions(
                    "Tap the dice to roll and select a highlighted token to move toward the home crown.");
            lo.setThumbnail("/games/ludo-online/banner.jpg");
            lo.setBanner("/games/ludo-online/banner.jpg");
            lo.setCategory("BOARD");
            lo.setEngine("UNITY_WEBGL");
            lo.setGameUrl("/games/ludo-online/index.html");
            lo.setOrientation("PORTRAIT");
            lo.setAspectRatio("9:16");
            lo.setVersion("1.0.0");
            lo.setStatus("ACTIVE");
            lo.setUnityLoaderType("UNITY_2019");
            lo.setUnityVersion("2019.4.41f2");
            lo.setPracticeModeOnly(true);
            lo.setRewardsEnabled(false);
            lo.setLeaderboardEnabled(false);
            lo.setMultiplayer(false);
            lo.setFeatured(true);
            lo.setTrending(true);
            lo.setEnabled(true);
            lo.setEngineImplemented(true);
            lo.setBadge("NEW");
            lo.setDisplayOrder(1);
            lo.setPlayCount(0L);
            lo.setSupportedModes(List.of("PRACTICE"));
            lo.setCreatedAt(Instant.now());
            lo.setUpdatedAt(Instant.now());
            gameRepo.save(lo);
        } else {
            gameRepo.findByGameCode("LUDO_ONLINE").ifPresent(lo -> {
                lo.setDisplayOrder(1);
                lo.setOrientation("PORTRAIT");
                lo.setAspectRatio("9:16");
                lo.setThumbnail("/games/ludo-online/banner.jpg");
                lo.setBanner("/games/ludo-online/banner.jpg");
                lo.setGameUrl("/games/ludo-online/index.html");
                lo.setUpdatedAt(Instant.now());
                gameRepo.save(lo);
            });
        }

        if (gameRepo.findByGameCode("LOTTERY_NUMBERS").isEmpty()) {
            Game ln = new Game();
            ln.setGameCode("LOTTERY_NUMBERS");
            ln.setName("Lottery Numbers");
            ln.setSlug("lottery-numbers");
            ln.setDescription(
                    "Pick your lucky lottery numbers, spin the draw sphere, and match winning balls in this HTML5 arcade game!");
            ln.setInstructions(
                    "Choose your numbered tickets, press spin to draw random lottery balls, and match numbers to win points.");
            ln.setThumbnail("/games/lottery-numbers/banner.jpg");
            ln.setBanner("/games/lottery-numbers/banner.jpg");
            ln.setCategory("CASUAL");
            ln.setEngine("HTML5");
            ln.setGameUrl("/games/lottery-numbers/index.html");
            ln.setOrientation("LANDSCAPE");
            ln.setAspectRatio("5:3");
            ln.setVersion("1.0.0");
            ln.setStatus("ACTIVE");
            ln.setUnityLoaderType("HTML5");
            ln.setPracticeModeOnly(true);
            ln.setRewardsEnabled(false);
            ln.setLeaderboardEnabled(false);
            ln.setMultiplayer(false);
            ln.setFeatured(true);
            ln.setTrending(true);
            ln.setEnabled(true);
            ln.setEngineImplemented(true);
            ln.setBadge("NEW");
            ln.setDisplayOrder(8);
            ln.setPlayCount(0L);
            ln.setSupportedModes(List.of("PRACTICE"));
            ln.setCreatedAt(Instant.now());
            ln.setUpdatedAt(Instant.now());
            gameRepo.save(ln);
        } else {
            gameRepo.findByGameCode("LOTTERY_NUMBERS").ifPresent(ln -> {
                ln.setEngine("HTML5");
                ln.setOrientation("LANDSCAPE");
                ln.setAspectRatio("5:3");
                ln.setThumbnail("/games/lottery-numbers/banner.jpg");
                ln.setBanner("/games/lottery-numbers/banner.jpg");
                ln.setGameUrl("/games/lottery-numbers/index.html");
                ln.setUpdatedAt(Instant.now());
                gameRepo.save(ln);
            });
        }

        if (gameRepo.findByGameCode("SLOT").isEmpty()) {
            Game sl = new Game();
            sl.setGameCode("SLOT");
            sl.setName("Billionaire Slots");
            sl.setSlug("slot");
            sl.setDescription(
                    "Spin the classic casino reels, trigger bonus rounds, and hit virtual jackpots in Billionaire Slots!");
            sl.setInstructions(
                    "Tap SPIN to spin the reels and match symbols across paylines.");
            sl.setThumbnail("/games/Slot/banner.jpg");
            sl.setBanner("/games/Slot/banner.jpg");
            sl.setCategory("CASUAL");
            sl.setEngine("UNITY_WEBGL");
            sl.setGameUrl("/games/Slot/index.html");
            sl.setOrientation("LANDSCAPE");
            sl.setAspectRatio("16:10");
            sl.setVersion("1.0.0");
            sl.setStatus("ACTIVE");
            sl.setUnityLoaderType("UNITY_2019");
            sl.setUnityVersion("2019.4.41f2");
            sl.setPracticeModeOnly(true);
            sl.setRewardsEnabled(false);
            sl.setLeaderboardEnabled(false);
            sl.setMultiplayer(false);
            sl.setFeatured(true);
            sl.setTrending(true);
            sl.setEnabled(true);
            sl.setEngineImplemented(true);
            sl.setBadge("NEW");
            sl.setDisplayOrder(9);
            sl.setPlayCount(0L);
            sl.setSupportedModes(List.of("PRACTICE"));
            sl.setCreatedAt(Instant.now());
            sl.setUpdatedAt(Instant.now());
            gameRepo.save(sl);
        } else {
            gameRepo.findByGameCode("SLOT").ifPresent(sl -> {
                sl.setOrientation("LANDSCAPE");
                sl.setAspectRatio("16:10");
                sl.setThumbnail("/games/Slot/banner.jpg");
                sl.setBanner("/games/Slot/banner.jpg");
                sl.setGameUrl("/games/Slot/index.html");
                sl.setUpdatedAt(Instant.now());
                gameRepo.save(sl);
            });
        }

        if (gameRepo.findByGameCode("LUCKY_WHEELS").isEmpty()) {
            Game lw = new Game();
            lw.setGameCode("LUCKY_WHEELS");
            lw.setName("Lucky Wheels");
            lw.setSlug("lucky-wheels");
            lw.setDescription(
                    "Spin the prize wheel and try your luck on the bonus wheel to multiply your points in Lucky Wheels!");
            lw.setInstructions(
                    "Place your bet, spin the main wheel, and take a chance on the second bonus wheel for bigger rewards.");
            lw.setThumbnail("/games/lucky-wheels/banner.jpg");
            lw.setBanner("/games/lucky-wheels/banner.jpg");
            lw.setCategory("CASUAL");
            lw.setEngine("HTML5");
            lw.setGameUrl("/games/lucky-wheels/index.html");
            lw.setOrientation("LANDSCAPE");
            lw.setAspectRatio("5:3");
            lw.setVersion("1.0.0");
            lw.setStatus("ACTIVE");
            lw.setUnityLoaderType("HTML5");
            lw.setPracticeModeOnly(true);
            lw.setRewardsEnabled(false);
            lw.setLeaderboardEnabled(false);
            lw.setMultiplayer(false);
            lw.setFeatured(true);
            lw.setTrending(true);
            lw.setEnabled(true);
            lw.setEngineImplemented(true);
            lw.setBadge("NEW");
            lw.setDisplayOrder(10);
            lw.setPlayCount(0L);
            lw.setSupportedModes(List.of("PRACTICE"));
            lw.setCreatedAt(Instant.now());
            lw.setUpdatedAt(Instant.now());
            gameRepo.save(lw);
        } else {
            gameRepo.findByGameCode("LUCKY_WHEELS").ifPresent(lw -> {
                lw.setEngine("HTML5");
                lw.setOrientation("LANDSCAPE");
                lw.setAspectRatio("5:3");
                lw.setThumbnail("/games/lucky-wheels/banner.jpg");
                lw.setBanner("/games/lucky-wheels/banner.jpg");
                lw.setGameUrl("/games/lucky-wheels/index.html");
                lw.setUpdatedAt(Instant.now());
                gameRepo.save(lw);
            });
        }

        if (gameRepo.findByGameCode("BIKE_HILL_RACING").isEmpty()) {
            Game bhr = new Game();
            bhr.setGameCode("BIKE_HILL_RACING");
            bhr.setName("Moto Hill Bike Racing");
            bhr.setSlug("bike-hill-racing");
            bhr.setDescription(
                    "Race up steep mountain trails, perform mid-air stunts, and conquer rugged hills in Moto Hill Bike Racing!");
            bhr.setInstructions(
                    "Use gas and brake pedals or arrow keys / WASD to accelerate, balance, and reach the checkered flag.");
            bhr.setThumbnail("/games/bike-hill-racing/banner.jpg");
            bhr.setBanner("/games/bike-hill-racing/banner.jpg");
            bhr.setCategory("ACTION");
            bhr.setEngine("UNITY_WEBGL");
            bhr.setGameUrl("/games/bike-hill-racing/index.html");
            bhr.setOrientation("LANDSCAPE");
            bhr.setAspectRatio("16:10");
            bhr.setVersion("1.0.0");
            bhr.setStatus("ACTIVE");
            bhr.setUnityLoaderType("UNITY_2019");
            bhr.setUnityVersion("2019.4.41f2");
            bhr.setPracticeModeOnly(true);
            bhr.setRewardsEnabled(false);
            bhr.setLeaderboardEnabled(false);
            bhr.setMultiplayer(false);
            bhr.setFeatured(true);
            bhr.setTrending(true);
            bhr.setEnabled(true);
            bhr.setEngineImplemented(true);
            bhr.setBadge("NEW");
            bhr.setDisplayOrder(11);
            bhr.setPlayCount(0L);
            bhr.setSupportedModes(List.of("PRACTICE"));
            bhr.setCreatedAt(Instant.now());
            bhr.setUpdatedAt(Instant.now());
            gameRepo.save(bhr);
        } else {
            gameRepo.findByGameCode("BIKE_HILL_RACING").ifPresent(bhr -> {
                bhr.setOrientation("LANDSCAPE");
                bhr.setAspectRatio("16:10");
                bhr.setThumbnail("/games/bike-hill-racing/banner.jpg");
                bhr.setBanner("/games/bike-hill-racing/banner.jpg");
                bhr.setGameUrl("/games/bike-hill-racing/index.html");
                bhr.setUpdatedAt(Instant.now());
                gameRepo.save(bhr);
            });
        }

        if (gameRepo.findByGameCode("LIQUID_SORT").isEmpty()) {
            Game ls = new Game();
            ls.setGameCode("LIQUID_SORT");
            ls.setName("Liquid Sort");
            ls.setSlug("liquid-sort");
            ls.setDescription(
                    "Sort vibrant colored liquids into matching glass bottles across 300 solvable puzzle levels!");
            ls.setInstructions(
                    "Tap a bottle to pick up its top color, then tap another bottle with matching top color or empty space to pour.");
            ls.setThumbnail("/images/games/liquid-sort.jpg");
            ls.setBanner("/images/games/liquid-sort.jpg");
            ls.setCategory("PUZZLE");
            ls.setEngine("REACT");
            ls.setGameUrl("/play/LIQUID_SORT");
            ls.setOrientation("PORTRAIT");
            ls.setAspectRatio("9:16");
            ls.setVersion("1.0.0");
            ls.setStatus("ACTIVE");
            ls.setUnityLoaderType("REACT");
            ls.setPracticeModeOnly(true);
            ls.setRewardsEnabled(true);
            ls.setLeaderboardEnabled(false);
            ls.setMultiplayer(false);
            ls.setFeatured(true);
            ls.setTrending(true);
            ls.setEnabled(true);
            ls.setEngineImplemented(true);
            ls.setBadge("NEW");
            ls.setDisplayOrder(12);
            ls.setPlayCount(0L);
            ls.setSupportedModes(List.of("PRACTICE"));
            ls.setCreatedAt(Instant.now());
            ls.setUpdatedAt(Instant.now());
            gameRepo.save(ls);
        } else {
            gameRepo.findByGameCode("LIQUID_SORT").ifPresent(ls -> {
                ls.setEngine("REACT");
                ls.setOrientation("PORTRAIT");
                ls.setAspectRatio("9:16");
                ls.setThumbnail("/images/games/liquid-sort.jpg");
                ls.setBanner("/images/games/liquid-sort.jpg");
                ls.setEngineImplemented(true);
                ls.setUpdatedAt(Instant.now());
                gameRepo.save(ls);
            });
        }

        if (gameRepo.findByGameCode("ARROW_PUZZLE").isEmpty()) {
            Game ap = new Game();
            ap.setGameCode("ARROW_PUZZLE");
            ap.setName("Arrow Escape Puzzle");
            ap.setSlug("arrow-puzzle");
            ap.setDescription("Tap unblocked arrows in the right order to clear the board across 55 handcrafted solvable levels.");
            ap.setInstructions("Tap an arrow whose path to the edge of the board is clear of other arrows. A blocked arrow costs 1 life!");
            ap.setThumbnail("/images/games/arrow-puzzle.jpg");
            ap.setBanner("/images/games/arrow-puzzle.jpg");
            ap.setCategory("PUZZLE");
            ap.setEngine("REACT");
            ap.setGameUrl("/play/ARROW_PUZZLE");
            ap.setOrientation("PORTRAIT");
            ap.setAspectRatio("9:16");
            ap.setVersion("1.0.0");
            ap.setStatus("ACTIVE");
            ap.setUnityLoaderType("REACT");
            ap.setPracticeModeOnly(true);
            ap.setRewardsEnabled(true);
            ap.setLeaderboardEnabled(false);
            ap.setMultiplayer(false);
            ap.setFeatured(true);
            ap.setTrending(true);
            ap.setEnabled(true);
            ap.setEngineImplemented(true);
            ap.setBadge("NEW");
            ap.setDisplayOrder(13);
            ap.setPlayCount(0L);
            ap.setSupportedModes(List.of("PRACTICE"));
            ap.setCreatedAt(Instant.now());
            ap.setUpdatedAt(Instant.now());
            gameRepo.save(ap);
        } else {
            gameRepo.findByGameCode("ARROW_PUZZLE").ifPresent(ap -> {
                ap.setEngine("REACT");
                ap.setOrientation("PORTRAIT");
                ap.setAspectRatio("9:16");
                ap.setThumbnail("/images/games/arrow-puzzle.jpg");
                ap.setBanner("/images/games/arrow-puzzle.jpg");
                ap.setEngineImplemented(true);
                ap.setUpdatedAt(Instant.now());
                gameRepo.save(ap);
            });
        }

        if (gameRepo.findByGameCode("KNIFE_HIT").isEmpty()) {
            Game kh = new Game();
            kh.setGameCode("KNIFE_HIT");
            kh.setName("Knife Hit");
            kh.setSlug("knife-hit");
            kh.setDescription("Throw knives into rotating logs across 5 Worlds and 100 Levels, dodge spikes and blades, slice apples, and defeat Bosses!");
            kh.setInstructions("Tap anywhere or press Space to throw a knife into the rotating log. Avoid hitting existing knives or red spikes!");
            kh.setThumbnail("/images/games/knife-hit.jpg");
            kh.setBanner("/images/games/knife-hit.jpg");
            kh.setCategory("ARCADE");
            kh.setEngine("REACT");
            kh.setGameUrl("/play/KNIFE_HIT");
            kh.setOrientation("PORTRAIT");
            kh.setAspectRatio("9:16");
            kh.setVersion("1.0.0");
            kh.setStatus("ACTIVE");
            kh.setUnityLoaderType("REACT");
            kh.setPracticeModeOnly(true);
            kh.setRewardsEnabled(true);
            kh.setLeaderboardEnabled(false);
            kh.setMultiplayer(false);
            kh.setFeatured(true);
            kh.setTrending(true);
            kh.setEnabled(true);
            kh.setEngineImplemented(true);
            kh.setBadge("NEW");
            kh.setDisplayOrder(14);
            kh.setPlayCount(0L);
            kh.setSupportedModes(List.of("PRACTICE"));
            kh.setCreatedAt(Instant.now());
            kh.setUpdatedAt(Instant.now());
            gameRepo.save(kh);
        } else {
            gameRepo.findByGameCode("KNIFE_HIT").ifPresent(kh -> {
                kh.setEngine("REACT");
                kh.setOrientation("PORTRAIT");
                kh.setAspectRatio("9:16");
                kh.setThumbnail("/images/games/knife-hit.jpg");
                kh.setBanner("/images/games/knife-hit.jpg");
                kh.setEngineImplemented(true);
                kh.setUpdatedAt(Instant.now());
                gameRepo.save(kh);
            });
        }

        if (gameRepo.findByGameCode("BLOCK_BLAST").isEmpty()) {
            Game bb = new Game();
            bb.setGameCode("BLOCK_BLAST");
            bb.setName("Block Blast");
            bb.setSlug("block-blast");
            bb.setDescription("Drag and drop colorful block pieces onto the 8x8 board, clear full rows and columns, and collect sparkling diamonds across 300 levels!");
            bb.setInstructions("Drag any of the 3 block pieces onto the 8x8 grid. Complete full rows or columns to clear blocks and collect diamond targets!");
            bb.setThumbnail("/images/games/block-blast.jpg");
            bb.setBanner("/images/games/block-blast.jpg");
            bb.setCategory("PUZZLE");
            bb.setEngine("REACT");
            bb.setGameUrl("/play/BLOCK_BLAST");
            bb.setOrientation("PORTRAIT");
            bb.setAspectRatio("9:16");
            bb.setVersion("1.0.0");
            bb.setStatus("ACTIVE");
            bb.setUnityLoaderType("REACT");
            bb.setPracticeModeOnly(true);
            bb.setRewardsEnabled(true);
            bb.setLeaderboardEnabled(false);
            bb.setMultiplayer(false);
            bb.setFeatured(true);
            bb.setTrending(true);
            bb.setEnabled(true);
            bb.setEngineImplemented(true);
            bb.setBadge("NEW");
            bb.setDisplayOrder(15);
            bb.setPlayCount(0L);
            bb.setSupportedModes(List.of("PRACTICE"));
            bb.setCreatedAt(Instant.now());
            bb.setUpdatedAt(Instant.now());
            gameRepo.save(bb);
        } else {
            gameRepo.findByGameCode("BLOCK_BLAST").ifPresent(bb -> {
                bb.setEngine("REACT");
                bb.setOrientation("PORTRAIT");
                bb.setAspectRatio("9:16");
                bb.setThumbnail("/images/games/block-blast.jpg");
                bb.setBanner("/images/games/block-blast.jpg");
                bb.setEngineImplemented(true);
                bb.setUpdatedAt(Instant.now());
                gameRepo.save(bb);
            });
        }

        if (gameRepo.findByGameCode("SPIRAL_BOUNCE").isEmpty()) {
            Game sb = new Game();
            sb.setGameCode("SPIRAL_BOUNCE");
            sb.setName("Spiral Bounce");
            sb.setSlug("spiral-bounce");
            sb.setDescription("Hold to smash through colorful 3D spiral platforms, build fireball combos, and avoid dark danger blocks across 100 levels!");
            sb.setInstructions("Hold anywhere (or press Space) to smash downward through colored platforms. Release before hitting dark blocks!");
            sb.setThumbnail("/images/games/spiral-bounce.jpg");
            sb.setBanner("/images/games/spiral-bounce.jpg");
            sb.setCategory("ARCADE");
            sb.setEngine("REACT");
            sb.setGameUrl("/play/SPIRAL_BOUNCE");
            sb.setOrientation("PORTRAIT");
            sb.setAspectRatio("9:16");
            sb.setVersion("1.0.0");
            sb.setStatus("ACTIVE");
            sb.setUnityLoaderType("REACT");
            sb.setPracticeModeOnly(true);
            sb.setRewardsEnabled(true);
            sb.setLeaderboardEnabled(false);
            sb.setMultiplayer(false);
            sb.setFeatured(true);
            sb.setTrending(true);
            sb.setEnabled(true);
            sb.setEngineImplemented(true);
            sb.setBadge("NEW");
            sb.setDisplayOrder(16);
            sb.setPlayCount(0L);
            sb.setSupportedModes(List.of("PRACTICE"));
            sb.setCreatedAt(Instant.now());
            sb.setUpdatedAt(Instant.now());
            gameRepo.save(sb);
        } else {
            gameRepo.findByGameCode("SPIRAL_BOUNCE").ifPresent(sb -> {
                sb.setEngine("REACT");
                sb.setOrientation("PORTRAIT");
                sb.setAspectRatio("9:16");
                sb.setThumbnail("/images/games/spiral-bounce.jpg");
                sb.setBanner("/images/games/spiral-bounce.jpg");
                sb.setEngineImplemented(true);
                sb.setUpdatedAt(Instant.now());
                gameRepo.save(sb);
            });
        }

        if (gameRepo.findByGameCode("ARCHERY_MASTER").isEmpty()) {
            Game am = new Game();
            am.setGameCode("ARCHERY_MASTER");
            am.setName("Archery Master");
            am.setSlug("archery-master");
            am.setDescription("Draw your bow in the Green Forest! Master wind physics, moving targets, breakable boards, and the 3-Phase Forest Guardian Boss across 10 levels.");
            am.setInstructions("Drag back with mouse or touch to aim and set bow power, then release to shoot. Account for gravity and forest wind!");
            am.setThumbnail("/images/games/archery-master.jpg");
            am.setBanner("/images/games/archery-master.jpg");
            am.setCategory("ACTION");
            am.setEngine("REACT");
            am.setGameUrl("/play/ARCHERY_MASTER");
            am.setOrientation("LANDSCAPE");
            am.setAspectRatio("16:9");
            am.setVersion("1.0.0");
            am.setStatus("ACTIVE");
            am.setUnityLoaderType("REACT");
            am.setPracticeModeOnly(true);
            am.setRewardsEnabled(true);
            am.setLeaderboardEnabled(false);
            am.setMultiplayer(false);
            am.setFeatured(true);
            am.setTrending(true);
            am.setEnabled(true);
            am.setEngineImplemented(true);
            am.setBadge("NEW");
            am.setDisplayOrder(17);
            am.setPlayCount(0L);
            am.setSupportedModes(List.of("PRACTICE"));
            am.setCreatedAt(Instant.now());
            am.setUpdatedAt(Instant.now());
            gameRepo.save(am);
        } else {
            gameRepo.findByGameCode("ARCHERY_MASTER").ifPresent(am -> {
                am.setEngine("REACT");
                am.setOrientation("LANDSCAPE");
                am.setAspectRatio("16:9");
                am.setThumbnail("/images/games/archery-master.jpg");
                am.setBanner("/images/games/archery-master.jpg");
                am.setEngineImplemented(true);
                am.setUpdatedAt(Instant.now());
                gameRepo.save(am);
            });
        }

        if (gameRepo.findByGameCode("THREE_PATTI").isEmpty()) {
            Game tp = new Game();
            tp.setGameCode("THREE_PATTI");
            tp.setName("Three Patti");
            tp.setSlug("three-patti");
            tp.setDescription("Multiplayer Teen Patti card game for 2-6 players! Play Blind or Seen, Chaal, Side Show, Show, and All-In with smart table limits.");
            tp.setInstructions("Join or create a table, place Blind or Seen bets, request a Side Show, or go All-In to win the pot!");
            tp.setCategory("BOARD");
            tp.setEngine("REACT");
            tp.setGameUrl("/play/THREE_PATTI");
            tp.setOrientation("LANDSCAPE");
            tp.setAspectRatio("16:9");
            tp.setThumbnail("/images/games/three-patti.jpg");
            tp.setBanner("/images/games/three-patti.jpg");
            tp.setVersion("1.0.0");
            tp.setStatus("ACTIVE");
            tp.setUnityLoaderType("REACT");
            tp.setPracticeModeOnly(false);
            tp.setRewardsEnabled(true);
            tp.setLeaderboardEnabled(false);
            tp.setMultiplayer(true);
            tp.setFeatured(true);
            tp.setTrending(true);
            tp.setEnabled(true);
            tp.setEngineImplemented(true);
            tp.setBadge("NEW");
            tp.setDisplayOrder(18);
            tp.setPlayCount(0L);
            tp.setSupportedModes(List.of("MULTIPLAYER", "PRIVATE_ROOM"));
            tp.setCreatedAt(Instant.now());
            tp.setUpdatedAt(Instant.now());
            gameRepo.save(tp);
        } else {
            gameRepo.findByGameCode("THREE_PATTI").ifPresent(tp -> {
                tp.setEngine("REACT");
                tp.setOrientation("LANDSCAPE");
                tp.setAspectRatio("16:9");
                tp.setThumbnail("/images/games/three-patti.jpg");
                tp.setBanner("/images/games/three-patti.jpg");
                tp.setMultiplayer(true);
                tp.setEngineImplemented(true);
                tp.setUpdatedAt(Instant.now());
                gameRepo.save(tp);
            });
        }

        if (gameRepo.findByGameCode("POKER").isEmpty()) {
            Game pk = new Game();
            pk.setGameCode("POKER");
            pk.setName("Poker");
            pk.setSlug("poker");
            pk.setDescription("Texas Hold'em Poker for 2-9 players! Pre-Flop, Flop, Turn & River with Main + Side Pots, AI Bots, and Private Tables.");
            pk.setInstructions("Post Small/Big Blinds, Check, Call, Bet, Raise or go All-In to make the best 5-card Texas Hold'em hand.");
            pk.setCategory("BOARD");
            pk.setEngine("REACT");
            pk.setGameUrl("/play/POKER");
            pk.setOrientation("LANDSCAPE");
            pk.setAspectRatio("16:9");
            pk.setThumbnail("/images/games/poker.jpg");
            pk.setBanner("/images/games/poker.jpg");
            pk.setVersion("1.0.0");
            pk.setStatus("ACTIVE");
            pk.setUnityLoaderType("REACT");
            pk.setPracticeModeOnly(false);
            pk.setRewardsEnabled(true);
            pk.setLeaderboardEnabled(false);
            pk.setMultiplayer(true);
            pk.setFeatured(true);
            pk.setTrending(true);
            pk.setEnabled(true);
            pk.setEngineImplemented(true);
            pk.setBadge("NEW");
            pk.setDisplayOrder(19);
            pk.setPlayCount(0L);
            pk.setSupportedModes(List.of("MULTIPLAYER", "PRIVATE_ROOM"));
            pk.setCreatedAt(Instant.now());
            pk.setUpdatedAt(Instant.now());
            gameRepo.save(pk);
        } else {
            gameRepo.findByGameCode("POKER").ifPresent(pk -> {
                pk.setEngine("REACT");
                pk.setOrientation("LANDSCAPE");
                pk.setAspectRatio("16:9");
                pk.setThumbnail("/images/games/poker.jpg");
                pk.setBanner("/images/games/poker.jpg");
                pk.setMultiplayer(true);
                pk.setEngineImplemented(true);
                pk.setUpdatedAt(Instant.now());
                gameRepo.save(pk);
            });
        }

        bannerRepo.deleteAll();
        Banner ssBanner = new Banner();
        ssBanner.setTitle("Subway Surf");
        ssBanner.setSubtitle("Dash along busy tracks and dodge oncoming trains!");
        ssBanner.setBadgeText("FREE TO PLAY");
        ssBanner.setCtaText("FREE PLAY");
        ssBanner.setRedirectPath("/play/SUBWAY_SURF");
        ssBanner.setDesktopImageUrl("/banners/subway-surf-desktop.jpg");
        ssBanner.setMobileImageUrl("/banners/subway-surf-mobile.jpg");
        ssBanner.setDisplayOrder(1);
        ssBanner.setActive(true);
        bannerRepo.save(ssBanner);

        Banner bpBanner = new Banner();
        bpBanner.setTitle("Balloon Popping");
        bpBanner.setSubtitle("Pop colorful balloons and beat your high score!");
        bpBanner.setBadgeText("FREE TO PLAY");
        bpBanner.setCtaText("FREE PLAY");
        bpBanner.setRedirectPath("/play/BALLOON_POPPING");
        bpBanner.setDesktopImageUrl("/banners/balloon-popping-desktop.webp");
        bpBanner.setMobileImageUrl("/banners/balloon-popping-mobile.webp");
        bpBanner.setDisplayOrder(2);
        bpBanner.setActive(true);
        bannerRepo.save(bpBanner);

        Banner fnBanner = new Banner();
        fnBanner.setTitle("Fruit Ninja");
        fnBanner.setSubtitle("Slice flying fruit and build combos!");
        fnBanner.setBadgeText("FREE TO PLAY");
        fnBanner.setCtaText("FREE PLAY");
        fnBanner.setRedirectPath("/play/FRUIT_NINJA");
        fnBanner.setDesktopImageUrl("/banners/fruit-ninja-desktop.jpg");
        fnBanner.setMobileImageUrl("/banners/fruit-ninja-mobile.jpg");
        fnBanner.setDisplayOrder(3);
        fnBanner.setActive(true);
        bannerRepo.save(fnBanner);

        Banner rcBanner = new Banner();
        rcBanner.setTitle("Road Cross Ultra");
        rcBanner.setSubtitle("Dash across busy highways and dodge traffic!");
        rcBanner.setBadgeText("FREE TO PLAY");
        rcBanner.setCtaText("FREE PLAY");
        rcBanner.setRedirectPath("/play/ROAD_CROSS_ULTRA");
        rcBanner.setDesktopImageUrl("/banners/road-cross-ultra-desktop.png");
        rcBanner.setMobileImageUrl("/banners/road-cross-ultra-mobile.jpg");
        rcBanner.setDisplayOrder(4);
        rcBanner.setActive(true);
        bannerRepo.save(rcBanner);

        Banner msBanner = new Banner();
        msBanner.setTitle("Monster Squid");
        msBanner.setSubtitle("Battle monster waves and survive the arena!");
        msBanner.setBadgeText("FREE TO PLAY");
        msBanner.setCtaText("FREE PLAY");
        msBanner.setRedirectPath("/play/MONSTER_SURVIVAL");
        msBanner.setDesktopImageUrl("/banners/monster-squid-desktop.jpg");
        msBanner.setMobileImageUrl("/banners/monster-squid-mobile.jpg");
        msBanner.setDisplayOrder(5);
        msBanner.setActive(true);
        bannerRepo.save(msBanner);

        Banner astroBanner = new Banner();
        astroBanner.setTitle("Talk to Astrologer");
        astroBanner.setSubtitle("What's next for you? Talk to an astrologer!");
        astroBanner.setBadgeText("ASTRO");
        astroBanner.setCtaText("TALK NOW");
        astroBanner.setRedirectPath("/astro");
        astroBanner.setDesktopImageUrl("/banners/astrologer-desktop.jpg");
        astroBanner.setMobileImageUrl("/banners/astrologer-mobile.jpg");
        astroBanner.setDisplayOrder(6);
        astroBanner.setActive(true);
        bannerRepo.save(astroBanner);

        if (dailyRewardRepo.count() == 0) {
            long[] amounts = { 10, 15, 20, 25, 30, 40, 100 };
            for (int i = 0; i < amounts.length; i++) {
                DailyReward dr = new DailyReward();
                dr.setDayNumber(i + 1);
                dr.setDiamonds(amounts[i]);
                dr.setLabel("Day " + (i + 1));
                dailyRewardRepo.save(dr);
            }
        }

        if (bundleRepo.count() == 0) {
            seedBundle(1000L, 9L, "", "GEMS", 1);
            seedBundle(6000L, 49L, "", "BAG", 2);
            seedBundle(14000L, 99L, "POPULAR", "BAG", 3);
            seedBundle(30000L, 199L, "BEST VALUE", "BAG", 4);
            seedBundle(80000L, 499L, "", "BAG", 5);
            seedBundle(200000L, 999L, "", "BAG", 6);
        }

        if (tournamentRepo.count() == 0) {
            String[] games = { "LUDO", "SNAKES_AND_LADDERS", "BUBBLE_SHOOTER", "TIC_TAC_TOE", "MEMORY_MATCH" };
            for (int i = 0; i < games.length; i++) {
                Tournament t = new Tournament();
                t.setName("PlayVerse " + games[i].replace('_', ' ') + " Open #" + (i + 1));
                t.setGameCode(games[i]);
                t.setDescription("Free-entry community tournament with virtual diamond rewards.");
                t.setStartDate(Instant.now().plusSeconds(3600L * (i + 1)));
                t.setEndDate(Instant.now().plusSeconds(86400L * (i + 2)));
                t.setMaxPlayers(500);
                t.setRegisteredPlayers(42 + i * 19);
                t.setRewardPoolDiamonds(1000L + i * 500L);
                t.setStatus(TournamentStatus.REGISTRATION_OPEN);
                tournamentRepo.save(t);
            }
        }

        if (userRepo.count() == 0) {
            for (int i = 1; i <= 20; i++) {
                User u = new User();
                u.setPlayerId(String.format("PV%06d", 100000 + i));
                u.setUsername("demo_player_" + i);
                u.setDisplayName("StarGamer " + i);
                u.setEmail("demo" + i + "@playverse.local");
                u.setPasswordHash(encoder.encode("DemoPass123!"));
                u.setRole(Role.USER);
                u.setLevel(1 + (i % 10));
                u.setXp(i * 180L);
                u.setTotalGames(i * 4L);
                u.setTotalWins(i * 2L);
                u.setOnline(i <= 6);
                u.setCreatedAt(Instant.now());
                u.setUpdatedAt(Instant.now());
                u = userRepo.save(u);

                Wallet w = new Wallet();
                w.setUserId(u.getId());
                w.setDiamondBalance(100L + i * 25L);
                w.setTotalEarned(100L + i * 25L);
                w.setCreatedAt(Instant.now());
                w.setUpdatedAt(Instant.now());
                walletRepo.save(w);
            }
        }

        if (userRepo.findByEmailIgnoreCase("admin@playverse.local").isEmpty()) {
            User admin = new User();
            admin.setPlayerId("PV000001");
            admin.setUsername("superadmin");
            admin.setDisplayName("PlayVerse Super Admin");
            admin.setEmail("admin@playverse.local");
            admin.setPasswordHash(encoder.encode("AdminPass123!"));
            admin.setRole(Role.SUPER_ADMIN);
            admin.setStatus("ACTIVE");
            admin.setLevel(99);
            admin.setXp(10000L);
            admin.setCreatedAt(Instant.now());
            admin.setUpdatedAt(Instant.now());
            admin = userRepo.save(admin);

            Wallet aw = new Wallet();
            aw.setUserId(admin.getId());
            aw.setDiamondBalance(10000L);
            aw.setTotalEarned(10000L);
            aw.setCreatedAt(Instant.now());
            aw.setUpdatedAt(Instant.now());
            walletRepo.save(aw);
        }

        if (videoRepo.count() == 0) {
            Video v1 = new Video();
            v1.setTitle("PlayVerse Ludo Grand Finals");
            v1.setCategory("Tournaments");
            v1.setLive(true);
            v1.setViewers(1240);
            videoRepo.save(v1);

            Video v2 = new Video();
            v2.setTitle("Bubble Shooter Pro Tips & Combos");
            v2.setCategory("Guides");
            v2.setLive(false);
            v2.setViewers(540);
            videoRepo.save(v2);
        }

        if (astroRepo.count() == 0) {
            for (String sign : List.of("Aries", "Taurus", "Gemini", "Leo", "Virgo", "Scorpio")) {
                AstroArticle a = new AstroArticle();
                a.setZodiacSign(sign);
                a.setPeriod("DAILY");
                a.setTitle(sign + " Daily Gaming Vibe");
                a.setContent("High focus and strategic clarity favor puzzle and board games today.");
                a.setLuckyColor("Electric Purple");
                astroRepo.save(a);
            }
        }
    }

    private void seedGame(String code, String name, String slug, String cat, boolean impl, boolean mp, boolean trend,
            String badge, int order) {
        Game g = new Game();
        g.setGameCode(code);
        g.setName(name);
        g.setSlug(slug);
        g.setDescription("Enjoy " + name + " with smooth animations and instant diamond rewards.");
        g.setInstructions("Play solo or challenge friends. Earn XP and virtual diamonds on completion.");
        g.setCategory(cat);
        g.setEngineImplemented(impl);
        g.setMultiplayer(mp);
        g.setTrending(trend);
        g.setFeatured(order <= 7);
        g.setEnabled(true);
        g.setBadge(badge);
        g.setDisplayOrder(order);
        g.setPlayCount(1000L - order * 50L);
        g.setSupportedModes(
                impl ? List.of("PRACTICE", "COMPUTER", "QUICK_MATCH", "PRIVATE_ROOM") : List.of("COMING_SOON"));
        g.setCreatedAt(Instant.now());
        g.setUpdatedAt(Instant.now());
        gameRepo.save(g);
    }

    private void seedBanner(String title, String sub, String badge, String cta, String path, String grad, int order) {
        Banner b = new Banner();
        b.setTitle(title);
        b.setSubtitle(sub);
        b.setBadgeText(badge);
        b.setCtaText(cta);
        b.setRedirectPath(path);
        b.setGradientCss(grad);
        b.setDisplayOrder(order);
        b.setActive(true);
        bannerRepo.save(b);
    }

    private void seedBundle(long diamonds, long priceInr, String badge, String iconType, int order) {
        DiamondBundle db = new DiamondBundle();
        db.setDiamonds(diamonds);
        db.setPriceInr(priceInr);
        db.setBadge(badge);
        db.setIconType(iconType);
        db.setActive(true);
        db.setDisplayOrder(order);
        bundleRepo.save(db);
    }
}
