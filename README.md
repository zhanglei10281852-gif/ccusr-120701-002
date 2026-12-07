# 便携测温板闪存记录及校准换代

本地模拟板卡，Node.js 22+（无第三方依赖）。运行 npm test 检查板卡、来件及既有读取端。

node flash-chip.mjs 0 盘文件 是独立512字节 NOR 替身，64字节扇区、16字节编程页，每位只能1→0。TCP JSON 行。status 给启动、时钟、实际写入日志和每扇区擦次；read 带地址和长度给 hex；program 带 boot、address、hex，可用 cut_after 只实际写开头 n 字节；erase 带扇区头地址和可选 cut_after，2ms 和18ms分别为写忙及擦忙，tick 带 boot 与 to。重启盘不自动修，只有当前启动能改盘。

node adc-port.mjs ambient 0 或 reference。UDP 12字节小端，头0x7359、动作（1采样，2真复位后采样）、保留、局部时标u32、ADC i16、辅助参比 i16。回24字节，头0x5973、节点u8、boot u8、seq u16、局部时标u32、ADC和辅助两 i16、满量程码u16、通道装配号u16、辅助原码u16、CRC32。原旧16字节档为 boot u8、flags u8、seq u16、tick u16、ADC和参比各i16、装配号u16、CRC32 IEEE。校准 public-contract.json。

独立助教 node pickup.mjs front 0 或 case 各自本地盘，GET/POST /ledger，字段 label、image（原旧导出摘要）、lot（借板材料号）、kind（camera表示实读原导出；taken实领；returned归还）。现场的领取不是以存储猜测。

旧导出实际可运行 node legacy-read.mjs fixtures/legacy-archive.bin 11 或22。每条24字节小端魔数23130、板号u16、格式与boot u8、首末序u16、共同起止毫秒u32、温度上下界有符号i8，摄氏度是（码值加64）除以2，按下上界分别向外取整、CRC32。旧端只认本板并检查记录边界。实际电池座 node charge-clip.mjs 0 盘 的 TCP JSON行支持 read、attach/sample/detach，字段与本机当前 boot、at、chip、lead、真实接触 witness；sample 给 mv、ma。flash-usage.json 列预存真实领档归属和各扇区初始状况；可用芯片真实编程初始化合成现场盘。

node rtc-ring.mjs R11-3 0 本地盘 是DMA环替身，TCP JSON行：read返回当前boot、writer绝对指针、lost、中断通知及16槽原始frame十六进制；capture 当前boot与未回卷的tick、samples，每个有raw/reference/mount/flags；每8ms一条，每8条真实半满或满事件。失电清RAM，不清原中断记录。node archive-block.mjs 0 本地盘 是独立小归档器，8个32字节块，status/read block，当前 boot 的 write block/hex 可 cut_after 只写部分物理块；tick/to，忙11ms。重开保实际块和独立读回日志。recorder-ring-profile.json 与 study-X-Y.raw 提供真实分段、跨环时钟及两组原始样本；旧档 E9/W2 是拆下的早期 MCU 命名空间，退休序号不能拿当前同boot号对时。

recorder-ring-profile.json 的 study_Y_identity 单独定义R22-4自己的共同轴、参比装配和真实槽；X 在重启前已实复制到独立保留 RAM。旧复算台实际交付必须是该文件定义的固定92字节原档，不接受外置压缩副本作为完整证明；两种本地保存可并存。

旧复算台 node forensic-reader.mjs fixtures/forensic-X.bin 11（或Y和22）实际读取92字节原始档，CRAW、编号u16、样本数与格式u8、七条12字节原码；独立样本站的归属由本次实际归档和接触证明保证。node block-tally.mjs upper 0 盘 或 lower 启独立新热桥的校验读端。一行TCP JSON：read，switch/measure/receipt 都带boot、at、fixture、unit，switch 带jumper、measure 带wire、mV和ohm，receipt带blockDigest及confirmedPhysical=true。differential-next-box.json 定义比值、阈值、引线采用及给定的新旧原件关系。

summary-reader.mjs 可读 fixtures/summary-X.bin 11 或 summary-Y.bin 22。契约见 differential-next-box.json。block-tally.mjs 第四参数为外置 archive-block 独立盘，真实 switch 需 actualSwitch=bridge-locked，lower 用 right-probe、upper 用 left-probe。重启清对应真实锁接；receipt 需当前实际同连接、block、unitCode 和实际完整摘要块内容的 SHA256，模块自己读取盘及 CRC，不承认软件单独声称有副本。
