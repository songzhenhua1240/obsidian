---
doc_type: weread-highlights-reviews
bookId: "730731"
reviewCount: 0
noteCount: 0
author: 陈雄华 林开雄
cover: https://cdn.weread.qq.com/weread/cover/1/YueWen_730731/t6_YueWen_730731.jpg
progress: 7%
readingTime: 0小时54分钟
readingDate: 2019-09-28
isbn: 9787115298393
lastReadDate: 2019-09-28

---
# 元数据
> [!abstract] Spring 3.0就这么简单
> - ![ Spring 3.0就这么简单|200](https://cdn.weread.qq.com/weread/cover/1/YueWen_730731/t6_YueWen_730731.jpg)
> - 书名： Spring 3.0就这么简单
> - 作者： 陈雄华 林开雄
> - 简介： 　　《Spring 3.0就这么简单》的主旨就是帮助读者尽快上手，掌握Spring 3.0的核心内容，正确地进行项目实战，同时汲取Spring的思想，并最终将这种思想灵活运用到实际工作中。
　　《Spring 3.0就这么简单》主要介绍了Spring 3.0的核心内容，不仅讲解了Spring 3.0的基础知识，还深入讨论了Spring IoC容器、Spring AOP、使用Spring JDBC访问数据库、集成Hibernate、Spring的事务管理、Spring MVC、单元测试、敏捷开发技术等内容，帮助读者快速入门并可以立刻使用Spring进行项目实战。本书展示了如何使用Spring自己动手打造服务平台框架，并在本书的最后给出一个开发实战案例。
　　《Spring 3.0就这么简单》语言简洁，实例丰富，可帮助读者迅速掌握使用Spring 3.0进行开发所需的各种技能。《Spring 3.0就这么简单》适合于具有一定Java编程基础的读者，以及在Java平台下进行各类软件开发的开发人员和测试人员等。
> - 出版时间： 2013-01-01 00:00:00
> - ISBN： 9787115298393
> - 分类： 计算机-计算机综合
> - 出版社： 人民邮电出版社
> - PC地址：https://weread.qq.com/web/reader/30d32e305b266b30ddff94b

# 高亮划线

## 第1章 快速入门

> 📌 xsi:schemaLocation="http://www.springframework.org/schema/beans￼             http://www.springframework.org/schema/beans/spring-beans-3.1.xsd￼             http://www.springframework.org/schema/context￼             http://www.springframework.org/schema/context/spring-context-3.1.xsd">￼         …￼       </beans>
   在IDEA中，刷新工程目录树，在src\main\resources文件夹下即可看到该配置文件。双击applicationContext.xml文件，添加如代码清单1-8所示的配置信息。
   代码清单1-8 DAO Bean的配置
   ￼       …￼       < beans …>￼         <!-- ❶扫描类包，将标注Spring注解的类自动转化Bean，同时完成Bean的注入-->￼         <context:component-scan base-package="com.smart.dao"/>￼         <!--❷定义一个使用DBCP实现的数据源-->￼           <bean id="dataSource" class="org.apache.commons.dbcp.BasicDataSource"￼                 destroy-method="close"￼                 p:driverClassName="com.mysql.jdbc.Driver"￼                 p:url="jdbc:mysql://localhost:3309/sampledb"￼                 p:username="root"￼                 p:password="1234" />￼           <!--❸定义JDBC模板Bean  -->￼           <bean id="jdbcTemplate" class="org.springframework.jdbc.core.JdbcTemplate"￼                   p:dataSource-ref="dataSource" />￼       </beans>
   在❶处，我们使用Spring的<context:component-scan>扫描指定类包下的所有类，这样在类中定义的Spring注解（如@Repository、@Autowired等）才能产生作用。
   在❷处，我们使用Jakarta的DBCP开源数据源实现方案定义了一个数据源，数据库驱动器类为com.mysql.jdbc.Driver，由于我们设置的MySQL数据库的服务端口为3309，而非默认的3306，所以数据库URL中显式指定了3309端口的信息。 
> ⏱ 2019-09-28 20:57:03 ^730731-4-28152

# 读书笔记

# 本书评论

